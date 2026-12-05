; Helix scope names. No overlapping captures on the same node,
; so the result doesn't depend on pattern ordering.

(comment) @comment

(string "\"" @string)
(string_content) @string
(escape_sequence) @constant.character.escape

(integer) @constant.numeric.integer
(float) @constant.numeric.float
(boolean) @constant.builtin.boolean

(primitive_type) @type.builtin
(type_identifier) @type

(json_declaration name: (identifier) @type)
(json_field name: (identifier) @variable.other.member)
(object_field key: (identifier) @variable.other.member)
(member_expression property: (identifier) @variable.other.member)

(function_declaration name: (identifier) @function)
(call_expression function: (identifier) @function)
(parameter name: (identifier) @variable.parameter)
(let_declaration name: (identifier) @variable)
(for_statement variable: (identifier) @variable)

(const_declaration name: (identifier) @constant)
((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]*$"))

["const" "let" "json"] @keyword.storage
"fn" @keyword.function
["if" "else"] @keyword.control.conditional
["for" "while" "in" "break" "continue"] @keyword.control.repeat
"return" @keyword.control.return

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
