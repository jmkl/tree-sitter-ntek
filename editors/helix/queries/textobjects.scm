(function_declaration body: (block) @function.inside) @function.around
(json_declaration) @class.around
(json_type (_) @class.inside)
(parameter) @parameter.inside
(comment) @comment.inside
(comment)+ @comment.around
