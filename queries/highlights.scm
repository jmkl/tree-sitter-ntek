; ntek highlights. Later patterns win in most editors, so the specific
; (predicate-based) patterns come last.

; ---- comments ---------------------------------------------------------------
(line_comment) @comment
(block_comment) @comment

; ---- keywords ---------------------------------------------------------------
["let" "const" "enum" "match" "import" "try" "@global" "@js"] @keyword
"fn" @keyword.function
"return" @keyword.return
["if" "else"] @keyword.conditional
["while" "for"] @keyword.repeat
"in" @keyword
(object_declaration "json" @keyword)
(boolean) @boolean

; ---- types ------------------------------------------------------------------
(primitive_type) @type.builtin
(type_identifier) @type
(object_declaration name: (identifier) @type)
(enum_declaration name: (identifier) @type)
(scoped_identifier path: (identifier) @type)
(scoped_identifier name: (identifier) @constant)
(decode_expression ["decode" "deserialize"] @function.builtin)

; ---- declarations -----------------------------------------------------------
(function_declaration name: (identifier) @function)
(parameter name: (identifier) @variable.parameter)
(field_declaration name: (identifier) @property)
(variable_declaration name: (identifier) @variable)
(variable_declaration "const" name: (identifier) @constant)
(tuple_pattern (identifier) @variable)
(variable_declaration "const" name: (tuple_pattern (identifier) @constant))
(global_declaration name: (identifier) @constant)
(js_declaration name: (identifier) @function)
(for_statement variable: (identifier) @variable)
(for_statement value: (identifier) @variable)
(pattern (identifier) @variable)

; ---- expressions ------------------------------------------------------------
(call_expression function: (identifier) @function.call)
(call_expression function: (member_expression property: (identifier) @function.method.call))
(member_expression property: (identifier) @property)
(tuple_index) @number
(pair key: (identifier) @property)
(pair key: (string) @property)
(identifier) @variable

; ---- literals ---------------------------------------------------------------
(integer) @number
(float) @number.float
(string) @string
(string_content) @string
(escape_sequence) @string.escape
(template_string) @string
(interpolation ["${" "}"] @punctuation.bracket)

; ---- operators and punctuation ----------------------------------------------
["+" "-" "*" "/" "%" "==" "!=" "<" ">" "<=" ">=" "&&" "||" "!"
 "=" "+=" "-=" "*=" "/=" "?" ".." "..=" "=>" "|"] @operator
["(" ")" "[" "]" "{" "}"] @punctuation.bracket
["," ";" ":" "." "::"] @punctuation.delimiter
(generic_type ["<" ">"] @punctuation.bracket)
(decode_expression ["<" ">"] @punctuation.bracket)

; ---- built-ins (match by name) ----------------------------------------------
((identifier) @constant.builtin
 (#eq? @constant.builtin "null"))

((identifier) @type.builtin
 (#match? @type.builtin "^(int|float|bool|str)$"))

((type_identifier) @type.builtin
 (#match? @type.builtin "^(int|float|bool|str|void|vec|option|result|tuple)$"))

((call_expression function: (identifier) @function.builtin)
 (#match? @function.builtin "^(print|format|typeof|int|float|str|abs|min|max|floor|ceil|round|sqrt|pow|serialize|serialize_pretty|json_parse)$"))

((identifier) @function.builtin
 (#eq? @function.builtin "typeof"))

((call_expression
   function: (member_expression property: (identifier) @function.builtin))
 (#match? @function.builtin "^(len|is_empty|push|pop|insert|remove|reverse|sort|extend|clear|contains|index_of|first|last|get|slice|join|keys|values|has|as_int|as_float|as_str|as_bool|as_vec|is_null|to_upper|to_lower|trim|trim_start|trim_end|starts_with|ends_with|find|replace|split|chars|repeat|to_int|to_float)$"))

((pattern (identifier) @constructor)
 (#match? @constructor "^(some|ok|err|none)$"))

((pattern (identifier) @variable.builtin)
 (#eq? @variable.builtin "_"))
