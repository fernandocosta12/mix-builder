# Mix Builder

App com as árvores de mix do Mix Master Online.

- `app.html`: o app. O programa baixa este arquivo ao abrir.
- `programa/`: código do programa para Windows (.exe).

**Para publicar uma versão nova:** altere o `app.html` e aumente o número em
`<meta name="mix-builder" content="N">`. O programa só troca se o número for maior.

Projeto de fã, sem vínculo com o jogo. Fórmulas, mapas e fotos: mixmasterarena.com. Fotos que faltam lá: reforged.com.br.
O app conta o uso de forma anônima. Dá para desligar no menu da paleta.

**Para gerar o .exe** (precisa do Go), dentro de `programa/`: copie o `app.html` para lá, rode
`go mod tidy` e `GOOS=windows GOARCH=amd64 go build -ldflags "-H windowsgui" -o "Mix Builder.exe" .`
