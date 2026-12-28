package main

import (
	_ "embed"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

//go:embed app.html
var embutido []byte

//go:embed inicio.html
var inicio []byte

var (
	// arquivo que o programa consulta para se atualizar
	urlAtualizacao = "https://raw.githubusercontent.com/fernandocosta12/mix-builder/main/app.html"
	endereco       = "127.0.0.1:47813" // porta fixa: os favoritos dependem do endereço
	reVersao       = regexp.MustCompile(`<meta name="mix-builder" content="(\d{1,9})">`)
)

const assinatura = "mix-builder "

type app struct {
	mu     sync.Mutex
	upd    sync.Mutex    // uma busca por vez
	pronto chan struct{} // fecha quando a primeira busca termina
	html   []byte
	versao int
	pasta  string
}

func versaoDe(b []byte) int {
	if len(b) < 10_000 || len(b) > 5_000_000 || !strings.HasSuffix(strings.TrimSpace(string(b)), "</html>") {
		return 0
	}
	m := reVersao.FindSubmatch(b)
	if m == nil {
		return 0
	}
	n, _ := strconv.Atoi(string(m[1]))
	return n
}

func (a *app) arquivo() string { return filepath.Join(a.pasta, "app.html") }

func novoApp(pasta string) *app {
	a := &app{html: embutido, versao: versaoDe(embutido), pasta: pasta, pronto: make(chan struct{})}
	if b, err := os.ReadFile(a.arquivo()); err == nil {
		if v := versaoDe(b); v > a.versao {
			a.html, a.versao = b, v
		}
	}
	return a
}

// busca a versão publicada; só troca se for válida e mais nova
func (a *app) atualizar() error {
	a.upd.Lock()
	defer a.upd.Unlock()
	c := http.Client{Timeout: 20 * time.Second}
	r, err := c.Get(urlAtualizacao)
	if err != nil {
		return err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return fmt.Errorf("status %d", r.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(r.Body, 5_000_001))
	if err != nil {
		return err
	}
	v := versaoDe(b)
	a.mu.Lock()
	defer a.mu.Unlock()
	if v <= a.versao {
		return nil
	}
	a.html, a.versao = b, v
	os.MkdirAll(a.pasta, 0o755)
	tmp := a.arquivo() + ".tmp"
	if err := os.WriteFile(tmp, b, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, a.arquivo())
}

func (a *app) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Host != endereco {
		http.Error(w, "host", http.StatusForbidden)
		return
	}
	a.mu.Lock()
	html, v := a.html, a.versao
	a.mu.Unlock()
	w.Header().Set("Cache-Control", "no-store")
	switch r.URL.Path {
	case "/":
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(html)
	case "/inicio": // tela de abertura enquanto procura versão nova
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(inicio)
	case "/pronto": // responde quando a busca acaba, ou em 6 s se a internet estiver lenta
		select {
		case <-a.pronto:
		case <-time.After(6 * time.Second):
		case <-r.Context().Done():
			return
		}
		fmt.Fprint(w, "ok")
	case "/buscar": // botão "Buscar atualização"
		if err := a.atualizar(); err != nil {
			http.Error(w, "sem conexão", http.StatusBadGateway)
			return
		}
		a.mu.Lock()
		v = a.versao
		a.mu.Unlock()
		fmt.Fprint(w, assinatura, v)
	case "/versao":
		w.Header().Set("Content-Type", "text/plain")
		fmt.Fprint(w, assinatura, v)
	default:
		http.NotFound(w, r)
	}
}

// abre o servidor local ou reaproveita o de outra janela já aberta
func servir(a *app) error {
	l, err := net.Listen("tcp", endereco)
	if err != nil {
		c := http.Client{Timeout: 2 * time.Second}
		r, e := c.Get("http://" + endereco + "/versao")
		if e != nil {
			return err
		}
		defer r.Body.Close()
		b, _ := io.ReadAll(io.LimitReader(r.Body, 100))
		if !strings.HasPrefix(string(b), assinatura) {
			return err
		}
		return nil
	}
	go http.Serve(l, a)
	go func() {
		a.atualizar()
		close(a.pronto)
		for {
			time.Sleep(30 * time.Minute)
			a.atualizar()
		}
	}()
	return nil
}
