# Architecture

- [Architecture](#architecture)
  - [`.husky`](#husky)
  - [`config`](#config)
  - [`dist`](#dist)
  - [`docs`](#docs)
  - [`src`](#src)
    - [`constants`](#constants)
    - [`interfaces`](#interfaces)
    - [`libs`](#libs)
    - [`public`](#public)
    - [`services`](#services)
    - [`shared`](#shared)
    - [`utils`](#utils)
    - [`views`](#views)
    - [`appsscript.json`](#appsscriptjson)
    - [`global.d.ts`](#globaldts)
    - [`index.ts`](#indexts)
  - [`.clasp.json`](#claspjson)
  - [`.editorconfig`](#editorconfig)
  - [`.eslintrc.js`](#eslintrcjs)
  - [`.prettierrc`](#prettierrc)
  - [`tsconfig.eslint.json`](#tsconfigeslintjson)
  - [`tsconfig.json`](#tsconfigjson)
  - [`webpack.config.js`](#webpackconfigjs)

## `.husky`

Folder which stores github hooks, by default it contains pre-commit hook which prevents push without fixing linter errors.

## `config`

Settings environment like ID of docs, sheets, drive and clasp-client.

## `dist`

This folder contains file html/css/js and bundle file from index.ts and files of services folder.

## `docs`

You found me! :wink:

## `src`

Where we keep all our source files.

### `common`

This folder containts file common.

### `constants`

This folder contains typescript [enums](https://www.typescriptlang.org/docs/handbook/enums.html)

### `interfaces`

This folder contains typescript [interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)

### `libs`

This folder contains function clone from repository like lodash and etc.

### `public`

This folder contains file css and js.

### `services`

This folder handles the logic of each screen.

### `utils`

This folder provides utilities from date formating, value formating and function input/ouput/read data of sheets, docs and drive by GAS.

### `views`

This folder containts file html of screens.

### `appsscript.json`

An Apps Script project [manifest](https://developers.google.com/apps-script/concepts/manifests) is a special JSON file that specifies a basic project information that Apps Script needs to run the script successfully.

### `global.d.ts`

This file of typescript [global-libraries](https://www.typescriptlang.org/docs/handbook/declaration-files/templates/global-d-ts.html)

### `index.ts`

The root application.

## `.clasp.json`

To develop and manage Apps Script projects from your terminal rather than the Apps Script editor, you can use an open-source tool called [clasp](https://developers.google.com/apps-script/guides/clasp).

## `.editorconfig`

[EditorConfig](https://editorconfig.org/) helps maintain consistent coding styles for multiple developers working on the same project across various editors and IDEs. The EditorConfig project consists of a file format for defining coding styles and a collection of text editor plugins that enable editors to read the file format and adhere to defined styles. EditorConfig files are easily readable and they work nicely with version control systems.

## `.eslintrc.js`

Eslint configuration file, See [the eslint doc](https://eslint.org/) for more.

## `.prettierrc`

Prettier is an opinionated code formatter. It enforces a consistent style by parsing your code and re-printing it with its own rules that take the maximum line length into account, wrapping code when necessary.

## `tsconfig.eslint.json`

Config eslint with tsconfig (https://github.com/typescript-eslint/typescript-eslint/blob/main/tsconfig.eslint.json).

## `tsconfig.json`

The presence of a [tsconfig.json](https://www.typescriptlang.org/docs/handbook/tsconfig-json.html) file in a directory indicates that the directory is the root of a TypeScript project. The tsconfig.json file specifies the root files and the compiler options required to compile the project.

## `webpack.config.js`

[webpack](https://webpack.js.org/concepts) is a static module bundler for modern JavaScript applications