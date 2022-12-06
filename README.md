# Admin System

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#reference">Reference</a>
    </li>
    <li>
      <a href="#tech-stack">Tech stack</a>
    </li>
    <li><a href="#prerequisites">Prerequisites</a></li>
    <li><a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#run-scripts">Run scripts</a></li>
      </ul>
    </li>
    <li><a href="#configure-gas-environment">Configure GAS environment</a></li>
    <li><a href="#advanced">Advanced</a></li>
    <li><a href="#documentation">Documentation</a></li>
  </ol>
</details>

## Reference
- http://briswell-vn.com/en/news/phat-trien-gas-bang-typescript/

## Tech stack
- [google-apps-script](https://developers.google.com/apps-script/overview)
- [google/clasp](https://github.com/google/clasp)
- [TypeScript](http://www.typescriptlang.org/)
- [webpack](https://webpack.js.org/)
- [ESLint](https://github.com/eslint/eslint)
- [Prettier](https://prettier.io/)

## Prerequisites
- [Node.js](https://nodejs.org/)
- [TypeScript](http://www.typescriptlang.org/)
- [google/clasp](https://github.com/google/clasp)

## Getting Started
### Prerequisites
* Yarn
```
npm install --global yarn
```
### Installation
1. Clone the repo
```
git clone --depth=1 https://github.com/BWV-Admin/admin-system.git <project_name>
cd <project_name>
```
2. Install dependencies
```
yarn install
```
3. Configure clasp

* Don't need replace appsscript.json in src folder
* In .clasp.json change rootDir is "dist"

```
yarn clasp login
yarn clasp create [scriptTitle]
(Create which scripts? standalone)
```
4. Set environment. Get script file then replace in .clasp.json
* **Original**:
* **Multi(Hieu)**: 1FMX5hgw7vagUo-lYqhW3fYnBgamgem4kMwogQDjGkD1DPONbD_ScausK
* **Multi(Sang)**:

### Run scripts
1. After run git commit/push, lint-staged and husky detect files are not formatted

* First run "yarn test" 
* Run "yarn lint:fix" to fix lint errors and then run "yarn format" to format all file *.ts

2. Open GAS

* Run "yarn clasp login"
* Run "yarn push" or run "yarn build" && "yarn clasp push"
* Run "yarn open" or run "yarn clasp open"

## Configure GAS environment
* Check script properties (environment's variables)
  <img src="./images/script-properties.png"/>
* Test deployments
  <img src="./images/test-deployments-1.png"/><br/>
  <img src="./images/test-deployments-2.png"/>
* Deployments
  <img src="./images/new-deployment-1.png"/><br/>
  <img src="./images/new-deployment-2.png"/>

## Advanced
### Using Es6 with Apps Script
[Using Es6 with Apps Script](http://ramblings.mcpher.com/Home/excelquirks/gassnips/es6shim)

## Documentation
This project includes a `docs` folder with more details on:

1. [Architecture](docs/architecture.md)
2. [Rules-coding](docs/rules-coding.md)