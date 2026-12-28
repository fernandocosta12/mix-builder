package main

import (
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func pagina(v int) string {
	return fmt.Sprintf(`<!DOCTYPE html><meta name="mix-builder" content="%d">%s</html>`, v, strings.Repeat("x", 12000))
}
func TestTudo(t *testing.T) {
	d := t.TempDir()
	base := versaoDe(embutido)
	if base < 1 {
		t.Fatal("html embutido sem versão")
	}
	corpo, st := "404", 404
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(st); io.WriteString(w, corpo) }))
	urlsAtualizacao = []string{"http://127.0.0.1:1/nada", s.URL}
	a := novoApp(d)
	a.atualizar()
	if a.versao != base {
		t.Fatal("404 mudou versão")
	}
	corpo, st = pagina(base + 5)[:9000], 200
	a.atualizar()
	corpo = pagina(base + 5)[:12000]
	a.atualizar()
	if a.versao != base {
		t.Fatal("aceitou arquivo cortado")
	}
	corpo = pagina(base + 5)
	if e := a.atualizar(); e != nil || a.versao != base+5 {
		t.Fatal("não atualizou", e)
	}
	corpo = pagina(base + 1)
	a.atualizar()
	if a.versao != base+5 {
		t.Fatal("voltou versão")
	}
	if novoApp(d).versao != base+5 {
		t.Fatal("não guardou")
	}
	if servir(a) != nil || servir(novoApp(d)) != nil {
		t.Fatal("segunda janela falhou")
	}
	r, _ := http.Get("http://" + endereco + "/versao")
	b, _ := io.ReadAll(r.Body)
	if string(b) != fmt.Sprint(assinatura, base+5) {
		t.Fatal(string(b))
	}
	corpo = pagina(base + 9)
	for _, u := range []string{"/pronto", "/buscar", "/inicio", "/"} {
		r, e := http.Get("http://" + endereco + u)
		if e != nil || r.StatusCode != 200 {
			t.Fatal(u, e, r)
		}
	}
	if a.versao != base+9 {
		t.Fatal("botão não atualizou")
	}
	manda := func(o, corpo string) int {
		q, _ := http.NewRequest("POST", "http://"+endereco+"/instalar", strings.NewReader(corpo))
		q.Header.Set("Origin", o)
		r, e := http.DefaultClient.Do(q)
		if e != nil {
			t.Fatal(e)
		}
		return r.StatusCode
	}
	if manda("https://site-ruim.com", pagina(base+20)) != 403 || manda("", pagina(base+20)) != 403 {
		t.Fatal("aceitou origem estranha")
	}
	if manda("http://"+endereco, pagina(base+2)) != 400 || manda("http://"+endereco, "x") != 400 {
		t.Fatal("aceitou antigo")
	}
	if manda("http://"+endereco, pagina(base+12)) != 200 || a.versao != base+12 {
		t.Fatal("não instalou")
	}
	st = 500
	if r, _ := http.Get("http://" + endereco + "/buscar"); r.StatusCode != 502 {
		t.Fatal("erro não avisado")
	}
	os.Remove(a.arquivo())
}
