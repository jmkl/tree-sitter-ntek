; ── Comments ──
(comment) @comment

; ── Literals ──
(string) @string
(string_content) @string
(escape_sequence) @string.escape
(integer) @number
(float) @number
(boolean) @boolean

; ── Types ──
(primitive_type) @type.builtin
(type_identifier) @type

; ── Declarations ──
(const_declaration name: (identifier) @constant)
(json_declaration name: (identifier) @type)
(json_field name: (identifier) @property)
(function_declaration name: (identifier) @function)
(parameter name: (identifier) @variable.parameter)
(let_declaration name: (identifier) @variable)
(for_statement variable: (identifier) @variable)

; ── Calls & members ──
(call_expression function: (identifier) @function.call)
(call_expression
  function: (member_expression property: (identifier) @function.method))
(member_expression property: (identifier) @property)
(object_field key: (identifier) @property)

; ── ALL_CAPS identifiers are constants ──
((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]*$"))

; ── Fallback ──
(identifier) @variable

; ── Keywords ──
[
  "const"
  "let"
  "json"
  "fn"
] @keyword

[
  "if"
  "else"
  "for"
  "in"
  "while"
  "break"
  "continue"
] @keyword.control

"return" @keyword.return

; ── Operators ──
[
  "=" "+=" "-=" "*=" "/=" "%="
  "==" "!=" "<" "<=" ">" ">="
  "+" "-" "*" "/" "%"
  "&&" "||" "!"
  ".." "..="
  "?"
] @operator

; ── Punctuation ──
[ "(" ")" "[" "]" "{" "}" ] @punctuation.bracket
[ "," ";" "." ":" ] @punctuation.delimiter
