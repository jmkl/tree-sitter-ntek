# tree-sitter-ntek

Tree-sitter grammar and highlight queries for [ntek](https://github.com/jmkl/ntek-language), the embedded
scripting language for JSON. See `SYMBOLS.md` for the full vocabulary.

> **Status: not yet generated.** The grammar was written without running the
> tree-sitter CLI. Run the steps below and fix whatever `generate` reports
> (most likely an unresolved-conflict message; add the pair it names to
> `conflicts`).

## Build and try

```sh
npm install                      # installs tree-sitter-cli
npx tree-sitter generate         # creates src/parser.c
npx tree-sitter test --update    # fills in the expected trees of test/corpus
git diff test/corpus             # review them: they should look sensible
npx tree-sitter parse examples/payload.ntek
npx tree-sitter highlight examples/payload.ntek
```

`test/corpus/basic.txt` ships with a placeholder `(source_file)` as every
expected tree; `--update` replaces them with what the parser actually produces.
Check that none contains `ERROR`.

## Editors

**Neovim** (nvim-treesitter):

```lua
vim.filetype.add({ extension = { ntek = "ntek" } })
require("nvim-treesitter.parsers").get_parser_configs().ntek = {
  install_info = { url = "/path/to/tree-sitter-ntek", files = { "src/parser.c" } },
  filetype = "ntek",
}
-- then :TSInstall ntek and copy queries/*.scm to ~/.config/nvim/queries/ntek/
```

**Helix** (`languages.toml`; copy `queries/` to `runtime/queries/ntek/`; Helix uses
slightly different capture names, e.g. `keyword.control.conditional`):

```toml
[[language]]
name = "ntek"
scope = "source.ntek"
file-types = ["ntek"]
comment-tokens = ["//"]
block-comment-tokens = [{ start = "/*", end = "*/" }]
indent = { tab-width = 4, unit = "    " }
language-servers = ["ntek-lsp"]

[language-server.ntek-lsp]
command = "ntek-lsp"

[[grammar]]
name = "ntek"
source = { path = "/path/to/tree-sitter-ntek" }
```

**Zed**: package as an extension with `languages/ntek/{config.toml,highlights.scm}`
and this grammar.

VS Code does not use tree-sitter for highlighting; it needs a TextMate grammar
(or semantic tokens from the language server).

## Notes on the grammar

- `{ }` at the start of a statement is a block, anywhere else an object literal
  (`conflicts` + `prec.dynamic`).
- Primitive type names (`int`, `str`, ...) are plain identifiers in ntek, so they
  parse as `type_identifier` and are highlighted by name in `highlights.scm`.
- Format placeholders (`{}`, `{name}`) live inside ordinary string literals, so the
  grammar does not treat them specially.
- Backtick template strings are parsed into `template_string` nodes with
  `string_content` and `interpolation` (`${expr}`, JS-style) children; all
  other braces/dollars are literal content. (The language lexer itself ends
  a template at the first backtick, so a nested template inside an
  interpolation does not compile, even though the grammar can represent it.)
- `match` appears as both `match_statement` and `match_expression`; the pair is
  declared in `conflicts`.
