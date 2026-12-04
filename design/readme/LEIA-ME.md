# README

As imagens do `README.md` ficam em `.github/readme/`: a capa (`capa.svg`) e as pills da stack (`stack/`). Cada tecnologia leva a cor da categoria do he4rt ink a que pertence (`docs/DESIGN.md` §2.7).

## Gerar as imagens

```bash
pip install fonttools brotli
node design/readme/gerar.mjs
```

O script usa o Playwright, que já é dependência do projeto, para medir os textos com as fontes reais, e o `pyftsubset` (do `fonttools`) para embutir em cada SVG só os caracteres que ele usa. Assim as imagens saem com Manrope e Nunito Sans no GitHub, sem depender de nada externo.

- **Mudou a stack:** edite `STACK` no script, rode de novo e atualize a tabela do `README.md` com os arquivos novos.
- **Logo de uma tecnologia nova:** acrescente o `path` dela em `icones.mjs`, copiado do [Simple Icons](https://simpleicons.org) (licença CC0).
