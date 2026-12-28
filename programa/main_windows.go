package main

import (
	"os"
	"path/filepath"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
)

func aviso(txt string, estilo uint32) int32 {
	t, _ := windows.UTF16PtrFromString(txt)
	c, _ := windows.UTF16PtrFromString("Mix Builder")
	r, _ := windows.MessageBox(0, t, c, estilo)
	return r
}

// identidade própria na barra de tarefas: o Windows passa a usar o ícone da janela,
// e não um ícone antigo guardado para este arquivo
func identidade() {
	id, err := windows.UTF16PtrFromString("Maj.MixBuilder.2")
	p := windows.NewLazySystemDLL("shell32.dll").NewProc("SetCurrentProcessExplicitAppUserModelID")
	if err == nil && p.Find() == nil {
		p.Call(uintptr(unsafe.Pointer(id)))
	}
}

func main() {
	identidade()
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base, _ = os.UserCacheDir()
	}
	pasta := filepath.Join(base, "MixBuilder")
	os.MkdirAll(pasta, 0o755)
	if err := servir(novoApp(pasta)); err != nil {
		aviso("Não consegui abrir o aplicativo. Reinicie o computador e tente de novo.", windows.MB_ICONERROR)
		return
	}
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		AutoFocus: true,
		DataPath:  filepath.Join(pasta, "webview"),
		WindowOptions: webview2.WindowOptions{
			Title: "Mix Builder", Width: 1280, Height: 820, IconId: 1, Center: true,
		},
	})
	if w == nil {
		if aviso("Falta um componente da Microsoft (WebView2) neste computador.\n\nAbrir a página oficial para instalar?", windows.MB_ICONWARNING|windows.MB_YESNO) == 6 {
			u, _ := windows.UTF16PtrFromString("https://developer.microsoft.com/microsoft-edge/webview2/")
			o, _ := windows.UTF16PtrFromString("open")
			windows.ShellExecute(0, o, u, nil, nil, windows.SW_SHOWNORMAL)
		}
		return
	}
	defer w.Destroy()
	w.Navigate("http://" + endereco + "/inicio")
	w.Run()
}
