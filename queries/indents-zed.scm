; Zed indent queries (Zed uses @indent/@end; Helix uses @indent.begin /
; @indent.end / @indent.branch in indents.scm — generate.nu installs this
; file as Zed's indents.scm).
(block "}" @end) @indent
(object_literal "}" @end) @indent
(array_literal "]" @end) @indent
(tuple_expression ")" @end) @indent
(tuple_pattern ")" @end) @indent
(object_declaration "}" @end) @indent
(enum_declaration "}" @end) @indent
(match_statement "}" @end) @indent
(match_expression "}" @end) @indent
(parameter_list ")" @end) @indent
(arguments ")" @end) @indent
(js_declaration "}@" @end) @indent