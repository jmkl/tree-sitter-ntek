let helix_config = {
    language: [
        {
            name: "ntek"
            scope: "source.ntek"
            "file-types": ["ntek"]
            "comment-tokens": ["//"]
            "block-comment-tokens": [
                {
                    start: "/*"
                    end: "*/"
                }
            ]
            indent: {
                "tab-width": 4
                unit: "    "
            }
            "language-servers": ["ntek-lsp"]
        }
    ]

    "language-server": {
        "ntek-lsp": {
            command: "ntek-lsp"
        }
    }

    grammar: [
        {
            name: "ntek"
            source: {
                path: $env.PWD
            }
        }
    ]
}

# Zed fetches the grammar with `git fetch --depth 1 origin <rev>` from
# `repository`, so rev must be a real commit reachable from that URL.
# For local dev: HEAD of this repo, over a file:// URL. The URL needs
# forward slashes on Windows ("file:///E:/..."); backslashes
# ("file:\\E:\...") make git fail to fetch.
let grammar_rev = (^git rev-parse HEAD | str trim)
let grammar_url = "file:///" ++ ($env.PWD | str replace --all '\' '/')

let zed_config = {
    id: "ntek"
    name: "ntek"
    description: "Language support for ntek."
    version: "0.0.1"
    schema_version: 1
    authors: ["jmkl <flipnism@gmail.com>"]
    repository: "https://github.com/jmkl/tree-sitter-ntek"

    grammars: {
        ntek: {
            repository: $grammar_url,
            rev: $grammar_rev
        }
    }

    lib: { kind: "Rust", version: "0.7.0" }

    language_servers: {
        ntek-lsp: {
            name: "ntek-lsp"
            languages: ["ntek"]
            language_ids: { ntek: "ntek" }
        }
    }
}
let ntek_config_zed = {
    name: "ntek"
    grammar: "ntek"
    path_suffixes: ["ntek"]
    line_comments: ["// "]
    tab_size: 4
    autoclose_before: ";:.,=}])>"
    brackets: [
        {
            start: "{"
            end: "}"
            close: true
            newline: true
        }
        {
            start: "["
            end: "]"
            close: true
            newline: true
        }
        {
            start: "("
            end: ")"
            close: true
            newline: true
        }
        {
            start: "\""
            end: "\""
            close: true
            newline: false
            not_in: ["string", "comment"]
        }
    ]
}
let parent = $env.PWD | path join "generate"
let helix = $parent | path join "helix"
let zed = $parent | path join "zed"
mkdir $helix
mkdir $zed
$helix_config | to toml | save -f ($helix | path join "languages.toml")
$zed_config | to toml | save -f ($zed | path join "extension.toml")
# Native stub registering the ntek-lsp language server (see zed-extension/).
cp ("zed-extension" | path join "Cargo.toml") ($zed | path join "Cargo.toml")
cp -r "zed-extension/src" $zed

# Zed clones the grammar into generate/zed/grammars/<name> and refuses to
# reuse a checkout whose origin is not `repository` ("already exists, but
# is not a git clone of ..."). Drop stale checkouts/wasm from a previous
# URL/rev; Zed recreates them on install.
rm -rf ($zed | path join "grammars")

# Zed checks out the committed rev, so uncommitted grammar changes are
# not seen by Zed (only the query copies under languages/ are current).
let dirty = (^git status --porcelain -- grammar.js src queries | str trim)
if not ($dirty | is-empty) {
    print "warning: uncommitted changes in grammar.js/src/queries; commit them first, Zed checks out a committed rev:"
    print $dirty
}

rm -rf ($helix | path join "queries")
cp -r "queries" $helix

let source = "queries"
let zed_ntek = $zed | path join "languages" | path join "ntek"
rm -rf $zed_ntek
mkdir $zed_ntek
cp -r -a ($"($source)/*" | into glob ) $zed_ntek
# Zed indents use @indent/@end captures, Helix @indent.begin/@end/@branch:
# install the Zed variant under the standard name.
cp ($source | path join "indents-zed.scm") ($zed_ntek | path join "indents.scm")
rm ($zed_ntek | path join "indents-zed.scm")
$ntek_config_zed | to toml | save -f ($zed_ntek | path join "config.toml")
