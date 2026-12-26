# ntek symbols (for syntax highlighting)

Everything an editor needs to know about the language's vocabulary.
File extension: `.ntek`. Comments: `// line`, `/* block */`.

## Keywords (reserved by the lexer)

`let` `const` `fn` `return` `if` `else` `for` `in` `while` `json` `true` `false` `typeof` `match` `enum` `import`

(`json` is both the schema-declaration keyword, `json User = {..};`, and a type.)

## Contextual words (ordinary identifiers, special in some positions)

| words                             | where                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| `some` `ok` `err` `none`          | `if let` and `match` patterns                                                       |
| `null`                            | the json null value (also `none` where an `option<T>` is expected)                  |
| `decode` `deserialize`            | followed by `<Type>(...)`                                                           |
| `vec` `option` `result`           | generic types: `vec<T>`, `option<T>`, `result<T, E>`                                |
| `int` `float` `bool` `str` `void` | primitive types; `int` `float` `bool` `str` also work as values: `typeof(x) == int` |

## Built-in functions

`print` `write` `format` `typeof` `int` `float` `str` `abs` `min` `max` `floor` `ceil` `round` `sqrt` `pow`
`serialize` `serialize_pretty` `json_parse` `decode<T>` `deserialize<T>`

## Built-in methods

- `str`: `len is_empty to_upper to_lower trim trim_start trim_end contains starts_with ends_with find replace split chars slice repeat to_int to_float`
- `vec`: `len is_empty push pop insert remove reverse sort extend clear contains index_of first last get slice join`
- `json`: `len keys values has get remove push is_null as_int as_float as_str as_bool as_vec`

## Operators

| kind       | symbols                                                                                                                                |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| arithmetic | `+` `-` `*` `/` `%`                                                                                                                    |
| comparison | `==` `!=` `<` `>` `<=` `>=`                                                                                                            |
| logical    | `&&` `\|\|` `!`                                                                                                                        |
| assignment | `=` `+=` `-=` `*=` `/=`                                                                                                                |
| other      | `?` `:` (ternary), `..` `..=` (ranges), `.` (member), `::` (enum variant / module path), `=>` (match arm), `\|` (pattern alternatives) |

## Punctuation

`(` `)` `{` `}` `[` `]` `,` `;` `:` `::` `.`

## Literals

| literal         | form                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| int             | `42`, `1_000`                                                                                                     |
| float           | `2.5`                                                                                                             |
| bool            | `true` `false`                                                                                                    |
| string          | `"text"` or `'text'`, escapes `\n \t \r \0 \\ \" \'`                                                              |
| template string | `` `...${expr}...` `` multi-line, no escapes; `${expr}` interpolates (JS-style), other braces/dollars are literal |
| array           | `[1, 2, 3]`                                                                                                       |
| object          | `{ key: value, "quoted key": value }`                                                                             |

## Identifiers

`[A-Za-z_][A-Za-z0-9_]*`

## Suggested highlight groups

| ntek                           | capture                                              |
| ------------------------------ | ---------------------------------------------------- |
| `let const in`                 | `@keyword`                                           |
| `fn`                           | `@keyword.function`                                  |
| `return`                       | `@keyword.return`                                    |
| `if else`                      | `@keyword.conditional`                               |
| `for while`                    | `@keyword.repeat`                                    |
| `true false`                   | `@boolean`                                           |
| `null`                         | `@constant.builtin`                                  |
| type names                     | `@type` / `@type.builtin`                            |
| `some ok err none` in patterns | `@constructor`                                       |
| function names                 | `@function` / `@function.call` / `@function.builtin` |
| methods                        | `@function.method.call` / `@function.builtin`        |
| object keys, fields            | `@property`                                          |
| parameters                     | `@variable.parameter`                                |
| numbers                        | `@number` / `@number.float`                          |
| strings                        | `@string`                                            |
| escapes (in `""`/`''` strings) | `@string.escape`                                     |
| operators                      | `@operator`                                          |
| brackets / delimiters          | `@punctuation.bracket` / `@punctuation.delimiter`    |
| comments                       | `@comment`                                           |
