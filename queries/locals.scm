(function_declaration) @local.scope
(block) @local.scope
(for_statement) @local.scope

(variable_declaration name: (identifier) @local.definition.var)
(tuple_pattern (identifier) @local.definition.var)
(parameter name: (identifier) @local.definition.parameter)
(for_statement variable: (identifier) @local.definition.var)
(for_statement value: (identifier) @local.definition.var)
(function_declaration name: (identifier) @local.definition.function)

(identifier) @local.reference
