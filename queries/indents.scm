[
  (block)
  (object_literal)
  (array_literal)
  (object_declaration)
  (enum_declaration)
  (match_statement)
  (match_expression)
  (parameter_list)
  (arguments)
] @indent.begin

[ "}" "]" ")" ] @indent.end @indent.branch
[
  (js_block)
] @indent

"}@" @outdent