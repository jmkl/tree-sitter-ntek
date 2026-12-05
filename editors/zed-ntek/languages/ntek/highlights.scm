; Zed capture names (dotted names fall back to their prefix).
; No overlapping captures on the same node.

(comment) @comment

(string "\"" @string)
(string_content) @string
(escape_sequence) @string.escape

(integer) @number
(float) @number
(boolean) @boolean

(primitive_type) @type
(type_identifier) @type

(json_declaration name: (identifier) @type)
(json_field name: (identifier) @property)
(object_field key: (identifier) @property)
(member_expression property: (identifier) @property)

(function_declaration name: (identifier) @function)
(call_expression function: (identifier) @function)
(parameter name: (identifier) @variable)
(let_declaration name: (identifier) @variable)
(for_statement variable: (identifier) @variable)

(const_declaration name: (identifier) @constant)
((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]*$"))

["const" "let" "json" "fn" "if" "else" "for" "while" "in" "break" "continue" "return"] @keyword

[
  "=" "+=" "-=" "*=" "/=" "%="
  "==" "!=" "<" "<=" ">" ">="
  "+" "-" "*" "/" "%"
  "&&" "||" "!"
  ".." "..="
  "?"
] @operator

["(" ")" "[" "]" "{" "}"] @punctuation.bracket
["," ";" "." ":"] @punctuation.delimiter
