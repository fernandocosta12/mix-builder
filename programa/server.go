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
	// endereços que o programa consulta para se atualizar
	urlsAtualizacao = []string{
		"https://raw.githubusercontent.com/fernandocosta12/mix-builder/main/app.html",
		"https://api.github.com/repos/fernandocosta12/mix-builder/contents/app.html",
	}
	endereco = "127.0.0.1:47813" // porta fixa: os favoritos dependem do endereço
	reVersao = regexp.MustCompile(`<meta name="mix-builder" content="(\d{1,9})">`)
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

// baixa de um endereço, sempre pedindo cópia nova
func baixar(url string) ([]byte, error) {
	sep := "?"
	if strings.Contains(url, "?") {
		sep = "&"
	}
	req, err := http.NewRequest("GET", url+sep+"t="+strconv.FormatInt(time.Now().UnixNano(), 36), nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "application/vnd.github.raw+json, text/plain, */*")
	req.Header.Set("Cache-Control", "no-cache")
	req.Header.Set("User-Agent", "MixBuilder")
	c := http.Client{Timeout: 15 * time.Second}
	r, err := c.Do(req)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, fmt.Errorf("resposta %d", r.StatusCode)
	}
	return io.ReadAll(io.LimitReader(r.Body, 5_000_001))
}

// troca o app só se o arquivo for válido e mais novo
func (a *app) instalar(b []byte) bool {
	v := versaoDe(b)
	a.mu.Lock()
	defer a.mu.Unlock()
	if v <= a.versao {
		return false
	}
	a.html, a.versao = b, v
	// guardar é para a próxima abertura; se falhar, a versão nova já vale agora
	os.MkdirAll(a.pasta, 0o755)
	tmp := a.arquivo() + ".tmp"
	if os.WriteFile(tmp, b, 0o644) == nil && os.Rename(tmp, a.arquivo()) != nil {
		os.WriteFile(a.arquivo(), b, 0o644)
	}
	return true
}

// procura versão nova; o segundo endereço cobre falha ou cópia antiga do primeiro
func (a *app) atualizar() error {
	a.upd.Lock()
	defer a.upd.Unlock()
	var erro error
	ok := false
	for _, u := range urlsAtualizacao {
		b, err := baixar(u)
		if err != nil {
			erro = err
			continue
		}
		ok = true
		if a.instalar(b) {
			return nil
		}
	}
	if ok {
		return nil
	}
	return erro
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
			http.Error(w, err.Error(), http.StatusBadGateway)
			return
		}
		a.mu.Lock()
		v = a.versao
		a.mu.Unlock()
		fmt.Fprint(w, assinatura, v)
	case "/instalar": // a própria janela baixou a versão nova e entrega aqui
		if r.Method != "POST" || r.Header.Get("Origin") != "http://"+endereco {
			http.Error(w, "origem", http.StatusForbidden)
			return
		}
		b, err := io.ReadAll(io.LimitReader(r.Body, 5_000_001))
		if err != nil || !a.instalar(b) {
			http.Error(w, "arquivo inválido ou antigo", http.StatusBadRequest)
			return
		}
		fmt.Fprint(w, "ok")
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
