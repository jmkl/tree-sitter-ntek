/**
 * @file Tree-sitter grammar for ntek, an embedded scripting language for JSON.
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  assign: 1,
  or: 3,
  and: 4,
  equality: 5,
  compare: 6,
  add: 7,
  mul: 8,
  unary: 9,
  postfix: 10,
};

module.exports = grammar({
  name: 'ntek',

  // Words that look like identifiers (`let`, `fn`, `true`, ...) become keywords.
  word: $ => $.identifier,

  extras: $ => [/\s/, $.line_comment, $.block_comment],

  // `{ }` at the start of a statement is a block; elsewhere it is an object literal.
  conflicts: $ => [
    [$.block, $.object_literal],
    [$.match_statement, $.match_expression],
    [$.conditional_expression, $.lambda_expression],
    // `c ? (x) : (y)` vs call on `c?`: GLR keeps both, the `:` decides.
    [$.conditional_expression],
  ],

  rules: {
    // Leading `#!` lines (shebang + `#!@flag:` directives) are skipped
    // before the first token, matching the lexer.
    source_file: $ => seq(repeat($.shebang), repeat($._statement)),

    shebang: _ => token(seq('#!', /[^\n]*/)),

    // ---- statements ---------------------------------------------------------

    _statement: $ => choice(
      $.variable_declaration,
      $.global_declaration,
      $.js_declaration,
      $.function_declaration,
      $.object_declaration,
      $.enum_declaration,
      $.import_statement,
      $.match_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      // Higher precedence than the expression reading of `if`, so at
      // statement start `if .. { }` stays a statement (`if x { } (y);`
      // is two statements, not a call on the if-expression).
      prec(1, $.if_statement),
      $.while_statement,
      $.for_statement,
      $.block,
      $.expression_statement,
    ),

    variable_declaration: $ => seq(
      choice('let', 'const'),
      field('name', choice($.identifier, $.tuple_pattern)),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', $._expression),
      ';',
    ),

    // let (a, b) = pair;   let (a, (b, c)) = pair;
    tuple_pattern: $ => seq('(', commaSep1($._bind_pattern), ')'),

    _bind_pattern: $ => choice($.identifier, $.tuple_pattern),

    // @global NAME[: type] = value; — persistent, mutable, uppercase name
    global_declaration: $ => seq(
      '@global',
      field('name', $.identifier),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', $._expression),
      ';',
    ),

    // @js name(params) { raw JavaScript }@ — body is raw text up to }@
    js_declaration: $ => seq(
      '@js',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      '{',
      field('body', $.js_body),
      '}@',
    ),

    js_body: $ => repeat1(choice(/[^}]+/, seq('}', choice(/\s/, /[^\s@}]/)))),

    // fn name(..)  or a method  fn Type::name(..)
    function_declaration: $ => seq(
      'fn',
      field('name', choice($.identifier, $.scoped_identifier)),
      field('parameters', $.parameter_list),
      optional(seq(':', field('return_type', $._type))),
      field('body', $.block),
    ),

    parameter_list: $ => seq('(', optional(commaSep1($.parameter)), ')'),

    parameter: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $._type),
      optional(seq('=', field('default', $._expression))),
    ),

    // json Name = { field: type, ... };
    object_declaration: $ => seq(
      'json',
      field('name', $.identifier),
      '=',
      '{',
      optional(seq(commaSep1($.field_declaration), optional(','))),
      '}',
      ';',
    ),

    field_declaration: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $._type),
    ),

    // enum Color { Red, Green, Blue }
    enum_declaration: $ => seq(
      'enum',
      field('name', $.identifier),
      '{',
      optional(seq(commaSep1($.identifier), optional(','))),
      '}',
    ),

    // import a;   import a::b::c;   import a::{x, y};
    import_statement: $ => seq(
      'import',
      field('path', $.identifier),
      repeat(seq('::', field('path', $.identifier))),
      optional(seq('::', '{', commaSep1(field('name', $.identifier)), optional(','), '}')),
      ';',
    ),

    // match value { pattern => body, ... }   (a statement: no trailing `;`)
    match_statement: $ => seq(
      'match',
      field('value', $._expression),
      '{',
      repeat($.match_arm),
      '}',
    ),

    match_expression: $ => seq(
      'match',
      field('value', $._expression),
      '{',
      repeat($.match_arm),
      '}',
    ),

    match_arm: $ => seq(
      field('pattern', $.pattern),
      '=>',
      field('body', choice($.block, $._expression)),
      optional(','),
    ),

    // A | B     _     name     Enum::Variant     some(p)     7     "s"     true
    pattern: $ => seq($._pattern_alternative, repeat(seq('|', $._pattern_alternative))),

    _pattern_alternative: $ => choice(
      $.identifier,
      $.scoped_identifier,
      $.integer,
      seq('-', $.integer),
      $.string,
      $.boolean,
      seq($.identifier, '(', $.pattern, ')'),
      seq('(', $.pattern, ')'),
    ),

    // Color::Red   mod::item   mod::Color::Red
    scoped_identifier: $ => seq(
      field('path', $.identifier),
      repeat1(seq('::', field('name', $.identifier))),
    ),

    return_statement: $ => seq('return', optional($._expression), ';'),

    break_statement: $ => seq('break', ';'),

    continue_statement: $ => seq('continue', ';'),

    if_statement: $ => seq(
      'if',
      choice(
        seq('let', field('pattern', $.pattern), '=', field('value', $._expression)),
        field('condition', $._expression),
      ),
      field('consequence', $.block),
      optional(field('alternative', $.else_clause)),
    ),

    else_clause: $ => seq('else', choice($.if_statement, $.block)),

    while_statement: $ => seq(
      'while',
      field('condition', $._expression),
      field('body', $.block),
    ),

    // for i in a..b { }    for x in items { }    for i, x in vec { }    for k, v in obj { }
    for_statement: $ => seq(
      'for',
      field('variable', $.identifier),
      optional(seq(',', field('value', $.identifier))),
      'in',
      field('iterable', $._expression),
      optional(seq(field('range_operator', choice('..', '..=')), field('end', $._expression))),
      field('body', $.block),
    ),

    block: $ => prec.dynamic(1, seq('{', repeat(choice($._statement, $.tail_expression)), '}')),

    expression_statement: $ => seq($._expression, ';'),

    // The last expression of a block, written without `;`: the block's
    // value (implicit return in a function body).
    tail_expression: $ => $._expression,

    // ---- types --------------------------------------------------------------

    // `json` is the only type that is also a keyword (aliased so queries can target it).
    _type: $ => choice(alias('json', $.primitive_type), $.function_type, $.generic_type, $._type_identifier),

    // vec<T>, option<T>, result<T, E>
    generic_type: $ => seq($._type_identifier, '<', commaSep1($._type), '>'),

    // fn(params) -> ret
    function_type: $ => seq(
      'fn',
      '(',
      optional(commaSep1($._type)),
      ')',
      '->',
      field('return_type', $._type),
    ),

    // int, float, bool, str, void, schema names, mod::Point, ... (highlighted via queries)
    _type_identifier: $ => alias(
      seq($.identifier, repeat(seq('::', $.identifier))),
      $.type_identifier,
    ),

    // ---- expressions --------------------------------------------------------

    _expression: $ => choice($._expr_no_obj, $.object_literal),

    // Everything an expression can be except an object literal. The
    // ternary branch uses this: `? {` is always the postfix form (the
    // `{` then belongs to a loop/match body), exactly like the runtime
    // parser, which treats `? {` as postfix.
    _expr_no_obj: $ => choice(
      $.identifier,
      $.integer,
      $.float,
      $.boolean,
      $.string,
      $.template_string,
      $.scoped_identifier,
      $.match_expression,
      $.array_literal,
      $.parenthesized_expression,
      $.tuple_expression,
      $.tuple_access,
      $.unary_expression,
      $.binary_expression,
      $.assignment_expression,
      $.conditional_expression,
      $.call_expression,
      $.member_expression,
      $.index_expression,
      $.lambda_expression,
      $.decode_expression,
      $.try_expression,
      $.defer_expression,
      // `if` as an expression: `let x = if c { 1 } else { 2 };`
      $.if_statement,
    ),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    // (a, b, ...) — a tuple literal. `(a)` alone stays parenthesized:
    // the comma after the first expression is what selects this rule.
    // A trailing comma is allowed (the runtime parser accepts it too).
    tuple_expression: $ => seq(
      '(',
      $._expression,
      repeat1(seq(',', $._expression)),
      optional(','),
      ')',
    ),

    array_literal: $ => seq('[', optional(commaSep1($._expression)), ']'),

    object_literal: $ => seq(
      '{',
      optional(seq(commaSep1(choice($.pair, $.spread_element)), optional(','))),
      '}',
    ),

    // `..base` in an object literal (struct update); only as the last entry.
    spread_element: $ => seq('..', $._expression),

    // keys are identifiers or JSON-style strings
    pair: $ => seq(
      field('key', choice($.identifier, $.string)),
      ':',
      field('value', $._expression),
    ),

    unary_expression: $ => prec(PREC.unary, seq(
      field('operator', choice('!', '-')),
      field('argument', $._expression),
    )),

    binary_expression: $ => choice(
      ...[
        [PREC.or, '||'],
        [PREC.and, '&&'],
        [PREC.equality, '=='],
        [PREC.equality, '!='],
        [PREC.compare, '<'],
        [PREC.compare, '>'],
        [PREC.compare, '<='],
        [PREC.compare, '>='],
        [PREC.add, '+'],
        [PREC.add, '-'],
        [PREC.mul, '*'],
        [PREC.mul, '/'],
        [PREC.mul, '%'],
      ].map(([precedence, operator]) =>
        prec.left(precedence, seq(
          field('left', $._expression),
          field('operator', operator),
          field('right', $._expression),
        )),
      ),
    ),

    assignment_expression: $ => prec.right(PREC.assign, seq(
      field('left', choice($.identifier, $.member_expression, $.index_expression)),
      field('operator', choice('=', '+=', '-=', '*=', '/=')),
      field('right', $._expression),
    )),

    // `x?` (postfix propagation) or `c ? a : b` (ternary), one rule: after
    // `?` the parser keeps reading a branch when one can start there
    // (`? [`, `? (`, `? 1`, ...), and reduces to the postfix form
    // otherwise (`? ;`, `? +`, `? {`) - the same rule the runtime parser
    // applies. The branch cannot start with `{` (see `_expr_no_obj`).
    conditional_expression: $ => seq(
      field('condition', $._expression),
      '?',
      optional(seq(
        field('consequence', $._expr_no_obj),
        ':',
        field('alternative', $._expression),
      )),
    ),

    call_expression: $ => prec.left(PREC.postfix, seq(
      field('function', $._expression),
      field('arguments', $.arguments),
    )),

    arguments: $ => seq(
      '(',
      optional(commaSep1(choice($._expression, $.named_argument))),
      ')',
    ),

    // `move_to(y: 2, x: 1)`: a labeled call argument.
    named_argument: $ => seq(
      field('name', $.identifier),
      ':',
      field('value', $._expression),
    ),

    member_expression: $ => prec.left(PREC.postfix, seq(
      field('object', $._expression),
      '.',
      field('property', $.identifier),
    )),

    // t.0 — positional access on a tuple. The index token swallows the
    // leading dot so `t.0.1` lexes as two positions instead of the
    // float `0.1` (the lexer's longest match prefers `.0` over `.`).
    tuple_access: $ => prec.left(PREC.postfix, seq(
      field('object', $._expression),
      field('index', $.tuple_index),
    )),

    tuple_index: _ => token(seq('.', /[0-9]+/)),

    index_expression: $ => prec.left(PREC.postfix, seq(
      field('object', $._expression),
      '[',
      field('index', $._expression),
      ']',
    )),

    // `try expr` — converts a raised error into err(str)
    try_expression: $ => prec(PREC.unary, seq(
      'try',
      field('argument', $._expression),
    )),

    // `defer name(args)` — capture a call as data without executing it
    defer_expression: $ => prec(PREC.unary, seq(
      'defer',
      field('function', $.identifier),
      field('arguments', $.arguments),
    )),

    // `ok(expr)` / `err(expr)` / `some(expr)` constructors
    construct_expression: $ => seq(
      field('kind', choice('ok', 'err', 'some')),
      '(',
      field('argument', $._expression),
      ')',
    ),

    // |x: int, y| x + y   |x| { ... }   || 42
    lambda_expression: $ => choice(
      seq('||', field('body', choice($.block, $._expression))),
      seq(
        '|',
        optional(commaSep1($.lambda_parameter)),
        '|',
        field('body', choice($.block, $._expression)),
      ),
    ),

    lambda_parameter: $ => seq(
      field('name', $.identifier),
      optional(seq(':', field('type', $._type))),
    ),

    // decode<T>(json)   deserialize<T>(text)
    decode_expression: $ => seq(
      choice('decode', 'deserialize'),
      '<',
      field('type', $._type),
      '>',
      '(',
      field('argument', $._expression),
      ')',
    ),

    // ---- literals -----------------------------------------------------------

    integer: _ => token(/[0-9][0-9_]*/),

    float: _ => token(/[0-9][0-9_]*\.[0-9][0-9_]*/),

    boolean: _ => choice('true', 'false'),

    string: $ => choice(
      seq('"', repeat(choice(alias($._double_string_content, $.string_content), $.escape_sequence)), '"'),
      seq("'", repeat(choice(alias($._single_string_content, $.string_content), $.escape_sequence)), "'"),
    ),

    _double_string_content: _ => token.immediate(prec(1, /[^"\\\n]+/)),
    _single_string_content: _ => token.immediate(prec(1, /[^'\\\n]+/)),

    escape_sequence: _ => token.immediate(
      /\\([ntr0\\"']|e|x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4})/,
    ),

    // `...` : multiline template string, no escapes; `${expr}` interpolates
    // any expression (JS-style), all other braces/dollars are literal text
    template_string: $ => seq(
      '`',
      repeat(choice(
        alias($.template_content, $.string_content),
        alias($.template_dollar, $.string_content),
        $.interpolation,
      )),
      '`',
    ),

    template_content: _ => token.immediate(prec(1, /[^`$]+/)),

    // A lone `$` (not followed by `{`) is literal content; at a real `${`
    // the longer interpolation opener wins the lexer's longest match.
    template_dollar: _ => token.immediate('$'),

    interpolation: $ => seq('${', field('expression', $._expression), '}'),

    // ---- misc ---------------------------------------------------------------

    identifier: _ => /[A-Za-z_][A-Za-z0-9_]*/,

    line_comment: _ => token(seq('//', /[^\n]*/)),

    block_comment: _ => token(seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/')),
  },
});

/**
 * One or more `rule`s separated by commas.
 * @param {RuleOrLiteral} rule
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}
