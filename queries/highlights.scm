; ntek highlights. Later patterns win in most editors (Zed, Helix), so
; the generic identifier capture comes FIRST and every specific pattern
; (declarations, calls, properties, predicates) is placed after it.

; ---- comments ---------------------------------------------------------------
(line_comment) @comment
(block_comment) @comment
(shebang) @comment
((line_comment) @comment.documentation
 (#match? @comment.documentation "^///[^/]"))
((block_comment) @comment.documentation
 (#match? @comment.documentation "^/[*][*][^*]"))

; ---- keywords ---------------------------------------------------------------
["let" "const" "enum" "match" "import" "try" "@global" "@js"] @keyword
"fn" @keyword.function
"return" @keyword.return
["if" "else"] @keyword.conditional
["while" "for"] @keyword.repeat
"in" @keyword
; `defer` gets its own capture so themes can style it apart from other
; keywords (e.g. italic) — falls back to @keyword where unstyled.
(defer_expression "defer" @keyword.defer)
(object_declaration "json" @keyword)
(boolean) @boolean

; ---- types ------------------------------------------------------------------
(primitive_type) @type.builtin
(type_identifier) @type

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
(tuple_index) @number

; ---- generic fallback (must precede every specific identifier capture) -----
(identifier) @variable

; SCREAMING_SNAKE names (@global / const references) read as constants.
; Specific patterns below (object keys, params, fn names) override this.
((identifier) @constant
 (#match? @constant "^[A-Z][A-Z0-9]*(_[A-Z0-9]+)+$|^[A-Z]{2,}$"))

; PascalCase names in match patterns are enum variants.
((pattern (identifier) @constant)
 (#match? @constant "^[A-Z][A-Za-z0-9_]*$"))

; ---- declarations -----------------------------------------------------------
(function_declaration name: (identifier) @function)
(js_declaration name: (identifier) @function)
(parameter name: (identifier) @variable.parameter)
(field_declaration name: (identifier) @property)
(variable_declaration "const" name: (identifier) @constant)
(tuple_pattern (identifier) @variable)
(variable_declaration "const" name: (tuple_pattern (identifier) @constant))
(global_declaration name: (identifier) @constant)
(object_declaration name: (identifier) @type)
; enum variants first, then the enum name itself wins back @type.
(enum_declaration (identifier) @constant)
(enum_declaration name: (identifier) @type)
(for_statement variable: (identifier) @variable)
(for_statement value: (identifier) @variable)

; ---- imports ----------------------------------------------------------------
; Module path segments read as types (like scoped paths below).
; Selective names by shape: PascalCase = type, snake_case = function.
; SCREAMING_SNAKE selective names keep the @constant capture above.
(import_statement path: (identifier) @type)
((import_statement name: (identifier) @type)
 (#match? @type "^[A-Z][a-z][A-Za-z0-9_]*$"))
((import_statement name: (identifier) @function.call)
 (#match? @function.call "^[a-z_][A-Za-z0-9_]*$"))

; ---- expressions ------------------------------------------------------------
(call_expression function: (identifier) @function.call)
(call_expression function: (member_expression property: (identifier) @function.method.call))
(member_expression property: (identifier) @property)
(defer_expression function: (identifier) @function.call)
; Object-literal keys get their own capture (falls back to @property).
(pair key: (identifier) @property.key)
(pair key: (string) @property.key)
(scoped_identifier path: (identifier) @type)
(scoped_identifier name: (identifier) @constant)
(decode_expression ["decode" "deserialize"] @function.builtin)

; ---- built-ins (match by name, last so they win) -----------------------------
((identifier) @constant.builtin
 (#eq? @constant.builtin "null"))

((identifier) @type.builtin
 (#match? @type.builtin "^(int|float|bool|str)$"))

((type_identifier) @type.builtin
 (#match? @type.builtin "^(int|float|bool|str|void|vec|option|result|tuple)$"))

((call_expression function: (identifier) @function.builtin)
 (#match? @function.builtin "^(print|write|format|typeof|int|float|str|abs|min|max|floor|ceil|round|sqrt|pow|serialize|serialize_pretty|json_parse)$"))

((identifier) @function.builtin
 (#eq? @function.builtin "typeof"))

((call_expression
   function: (member_expression property: (identifier) @function.builtin))
 (#match? @function.builtin "^(len|is_empty|push|pop|insert|remove|reverse|sort|extend|clear|contains|index_of|first|last|get|slice|join|keys|values|has|as_int|as_float|as_str|as_bool|as_vec|is_null|unwrap_or|to_upper|to_lower|trim|trim_start|trim_end|starts_with|ends_with|find|replace|split|chars|repeat|to_int|to_float)$"))

((pattern (identifier) @constructor)
 (#match? @constructor "^(some|ok|err|none)$"))

((pattern (identifier) @variable.builtin)
 (#eq? @variable.builtin "_"))
