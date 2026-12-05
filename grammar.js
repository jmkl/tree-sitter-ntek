/**
 * Tree-sitter grammar for the .ntek language.
 *
 * Covers the canonical example from spec §19:
 *   const / json type declarations / fn / let / for-in ranges / while /
 *   if-else / ternary / compound assignment / vec<T> / object + array literals.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  assign: 1,
  ternary: 2,
  range: 3,
  or: 4,
  and: 5,
  equality: 6,
  relational: 7,
  additive: 8,
  multiplicative: 9,
  unary: 10,
  call: 11,
  member: 12,
};

module.exports = grammar({
  name: 'ntek',

  word: ($) => $.identifier,

  extras: ($) => [/\s/, $.comment],

  supertypes: ($) => [$._expression, $._statement],

  inline: ($) => [$._item],

  rules: {
    // ───────────────────────── Program ─────────────────────────
    source_file: ($) => repeat($._item),

    _item: ($) =>
      choice($.json_declaration, $.function_declaration, $._statement),

    // ───────────────────────── Declarations ─────────────────────────
    // const APP_NAME: str = "PhotoCraft";
    const_declaration: ($) =>
      seq(
        'const',
        field('name', $.identifier),
        optional(seq(':', field('type', $._type))),
        '=',
        field('value', $._expression),
        ';',
      ),

    // json Person = { name: str, age: int };
    json_declaration: ($) =>
      seq(
        'json',
        field('name', $.identifier),
        '=',
        field('body', $.json_type),
        optional(';'),
      ),

    json_type: ($) =>
      seq('{', optional(seq(commaSep1($.json_field), optional(','))), '}'),

    json_field: ($) =>
      seq(field('name', $.identifier), ':', field('type', $._type)),

    // fn greet(person: Person, prefix: str = "Hello") { ... }
    function_declaration: ($) =>
      seq(
        'fn',
        field('name', $.identifier),
        field('parameters', $.parameter_list),
        optional(seq(':', field('return_type', $._type))),
        field('body', $.block),
      ),

    parameter_list: ($) =>
      seq('(', optional(seq(commaSep1($.parameter), optional(','))), ')'),

    parameter: ($) =>
      seq(
        field('name', $.identifier),
        ':',
        field('type', $._type),
        optional(seq('=', field('default', $._expression))),
      ),

    // ───────────────────────── Types ─────────────────────────
    _type: ($) =>
      choice(
        $.primitive_type,
        $.generic_type,
        alias($.identifier, $.type_identifier),
      ),

    primitive_type: (_) => choice('int', 'float', 'str', 'bool', 'void'),

    // vec<Person>
    generic_type: ($) =>
      seq(
        field('name', alias($.identifier, $.type_identifier)),
        '<',
        commaSep1($._type),
        '>',
      ),

    // ───────────────────────── Statements ─────────────────────────
    _statement: ($) =>
      choice(
        $.const_declaration,
        $.let_declaration,
        $.if_statement,
        $.for_statement,
        $.while_statement,
        $.return_statement,
        $.break_statement,
        $.continue_statement,
        $.expression_statement,
      ),

    block: ($) => seq('{', repeat($._statement), '}'),

    let_declaration: ($) =>
      seq(
        'let',
        field('name', $.identifier),
        optional(seq(':', field('type', $._type))),
        optional(seq('=', field('value', $._expression))),
        ';',
      ),

    expression_statement: ($) => seq($._expression, ';'),

    if_statement: ($) =>
      seq(
        'if',
        field('condition', $._expression),
        field('consequence', $.block),
        optional(field('alternative', $.else_clause)),
      ),

    else_clause: ($) => seq('else', choice($.if_statement, $.block)),

    for_statement: ($) =>
      seq(
        'for',
        field('variable', $.identifier),
        'in',
        field('iterable', $._expression),
        field('body', $.block),
      ),

    while_statement: ($) =>
      seq(
        'while',
        field('condition', $._expression),
        field('body', $.block),
      ),

    return_statement: ($) => seq('return', optional($._expression), ';'),

    break_statement: (_) => seq('break', ';'),

    continue_statement: (_) => seq('continue', ';'),

    // ───────────────────────── Expressions ─────────────────────────
    _expression: ($) =>
      choice(
        $.assignment_expression,
        $.ternary_expression,
        $.range_expression,
        $.binary_expression,
        $.unary_expression,
        $.call_expression,
        $.member_expression,
        $.index_expression,
        $.parenthesized_expression,
        $.object_literal,
        $.array_literal,
        $.string,
        $.float,
        $.integer,
        $.boolean,
        $.identifier,
      ),

    // count += 1   |   x = 5   |   a.b = 3   |   v[0] = 1
    assignment_expression: ($) =>
      prec.right(
        PREC.assign,
        seq(
          field('left', choice($.identifier, $.member_expression, $.index_expression)),
          field('operator', choice('=', '+=', '-=', '*=', '/=', '%=')),
          field('right', $._expression),
        ),
      ),

    // cond ? a : b
    ternary_expression: ($) =>
      prec.right(
        PREC.ternary,
        seq(
          field('condition', $._expression),
          '?',
          field('consequence', $._expression),
          ':',
          field('alternative', $._expression),
        ),
      ),

    // 0..10   |   0..=10000
    range_expression: ($) =>
      prec.left(
        PREC.range,
        seq(
          field('start', $._expression),
          field('operator', choice('..=', '..')),
          field('end', $._expression),
        ),
      ),

    binary_expression: ($) => {
      /** @type {Array<[number, string[]]>} */
      const table = [
        [PREC.or, ['||']],
        [PREC.and, ['&&']],
        [PREC.equality, ['==', '!=']],
        [PREC.relational, ['<', '<=', '>', '>=']],
        [PREC.additive, ['+', '-']],
        [PREC.multiplicative, ['*', '/', '%']],
      ];

      return choice(
        ...table.map(([precedence, operators]) =>
          prec.left(
            precedence,
            seq(
              field('left', $._expression),
              field('operator', choice(...operators)),
              field('right', $._expression),
            ),
          ),
        ),
      );
    },

    unary_expression: ($) =>
      prec(
        PREC.unary,
        seq(
          field('operator', choice('!', '-', '+')),
          field('argument', $._expression),
        ),
      ),

    call_expression: ($) =>
      prec(
        PREC.call,
        seq(
          field('function', $._expression),
          field('arguments', $.argument_list),
        ),
      ),

    argument_list: ($) =>
      seq('(', optional(seq(commaSep1($._expression), optional(','))), ')'),

    member_expression: ($) =>
      prec(
        PREC.member,
        seq(
          field('object', $._expression),
          '.',
          field('property', $.identifier),
        ),
      ),

    index_expression: ($) =>
      prec(
        PREC.member,
        seq(
          field('object', $._expression),
          '[',
          field('index', $._expression),
          ']',
        ),
      ),

    parenthesized_expression: ($) => seq('(', $._expression, ')'),

    // { name: "Jane", age: 25 }
    object_literal: ($) =>
      seq('{', optional(seq(commaSep1($.object_field), optional(','))), '}'),

    object_field: ($) =>
      seq(
        field('key', choice($.identifier, $.string)),
        ':',
        field('value', $._expression),
      ),

    // [person, { name: "Jane", age: 25 }]
    array_literal: ($) =>
      seq('[', optional(seq(commaSep1($._expression), optional(','))), ']'),

    // ───────────────────────── Literals & tokens ─────────────────────────
    boolean: (_) => choice('true', 'false'),

    integer: (_) =>
      token(
        choice(
          /0[xX][0-9a-fA-F][0-9a-fA-F_]*/,
          /0[bB][01][01_]*/,
          /\d[\d_]*/,
        ),
      ),

    // Requires digits on both sides of '.', so `0..=10` lexes as int, '..=', int.
    float: (_) => token(/\d[\d_]*\.\d[\d_]*([eE][+-]?\d+)?/),

    string: ($) =>
      seq(
        '"',
        repeat(choice($.string_content, $.escape_sequence)),
        '"',
      ),

    string_content: (_) => token.immediate(prec(1, /[^"\\\n]+/)),

    escape_sequence: (_) =>
      token.immediate(seq('\\', choice(/[nrt0"'\\%]/, /x[0-9a-fA-F]{2}/, /u\{[0-9a-fA-F]+\}/))),

    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,

    comment: (_) =>
      token(
        choice(
          seq('//', /[^\r\n]*/),
          seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
        ),
      ),
  },
});

/**
 * One or more `rule`s separated by commas.
 * @param {RuleOrLiteral} rule
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}
