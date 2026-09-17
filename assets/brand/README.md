# Marca — BusinessOS Odonto

Arquivos originais entregues pelo design. **Não usar direto na aplicação**: apesar da
extensão `.png`, os dois arquivos são **JPEG** (sem canal alfa) com fundo preto. Aplicados
no tema escuro, aparecem como um retângulo mais claro atrás da marca.

| Arquivo | Conteúdo |
| --- | --- |
| `businessos-odonto-logo-horizontal.png` | Assinatura horizontal: símbolo de dente + `BUSINESSOS` / `ODONTO` |
| `businessos-odonto-logo-sphere.png` | Selo circular (esfera) com o símbolo e a assinatura |

## Assets derivados

`scripts/build-brand-assets.mjs` desfaz o fundo preto (alfa = luminância do pixel),
recorta as sobras e gera os arquivos usados em produção:

```bash
node scripts/build-brand-assets.mjs
```

| Saída | Uso |
| --- | --- |
| `public/brand/businessos-odonto-logo.png` | Navbar e rodapé da landing (`797x163`, com alfa) |
| `public/brand/businessos-odonto-seal.png` | Selo na seção "Para quem é" (`636x627`, com alfa) |
| `src/app/icon.png` | Favicon / app icon (`512x512`, achatado sobre o navy `#05080f`) |

Reexecute o script sempre que os originais em `assets/brand/` mudarem. Se a landing já
tiver sido servida, limpe `.next/cache/images` — o otimizador do Next não invalida o cache
por mtime do arquivo.

## Identidade

O símbolo de dente em SVG do produto (`src/shared/components/brand.tsx`) continua sendo a
marca usada **dentro** da aplicação — sidebar, telas internas e os mockups da landing, para
que a landing represente a interface real. Os PNGs acima são a assinatura comercial,
aplicada apenas no cabeçalho, rodapé e seções institucionais da landing.
