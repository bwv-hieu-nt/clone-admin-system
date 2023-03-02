# Admin System
<!-- Improved compatibility of back to top link: See: https://github.com/othneildrew/Best-README-Template/pull/73 -->
<a name="readme-top"></a>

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
    <li><a href="#deploy-to-staging">Deploy to Staging</a></li>
    <li><a href="#deploy-to-production">Deploy to Production</a></li>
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

<p align="right">(<a href="#readme-top">back to top</a>)</p>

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
* **Dev**: 1LI9CJ31alYXZwhnsB8fwvn6tNpFKUEHeGCpVR4L-Jq7K1Nasbn4czLYn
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

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Configure GAS environment
Set docs, sheets and drive ID in config/env.js (reference env.js.example, remove .example before push)

Reference link: https://docs.google.com/spreadsheets/d/18O7RduAzHCI4Wx14uS0nOMWmIZ90PaQI2Rzab87gtLk/edit#gid=0

| Variable                 | Note            |
| ------------------------ | --------------- |
| PROJECT_LIST_SHEET_ID    | ID spreadsheets |
| CONTRACT_FORMAT_DOC_ID   | ID document     |
| ACCEPTANCE_FORMAT_DOC_ID | ID document     |
| BWJ_CONTRACT_FOLDER_ID   | ID drive folder |
| BILLING_FOLDER_ID         | ID drive folder |
| INVOICE_FORMAT_SHEET_ID         | ID spreadsheets folder |



* Check script properties (environment's variables)

&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(Script properties will be initialized first in the doGet function (the program will be run in the doGet function) when the web apps are launched)

<img src="./images/script-properties.png"/>

* Test deployments
  <img src="./images/test-deployments-1.png"/><br/>
  <img src="./images/test-deployments-2.png"/>
* Deployments
  <img src="./images/new-deployment-1.png"/><br/>
  <img src="./images/new-deployment-2.png"/>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Deploy to Staging 

1. Confirm the files of the "/config/clasp.stg.json" and "/config/stg.env.js". These are exchanged ".clasp.json" and "/config/env.js".
2. Implement "sh script-release.sh stg". Need to login to Google while deploying.
3. Access the project site on GAS in your web browser and confirm the programs that you updated.
4. Click the "deploy" button and click the "New deployment".
5. Set the branch name to the "Description" text box. Choose the "User accessing the web app" in "Execute as" text box and "anyone with Google account" in "Who has access" text box. You will get the URL of Admin system site.
6. Access the Admin system site. After that, the property settings in the project on GAS are updated.

## Deploy to Production

1. Confirm the files of the "/config/clasp.prod.json" and "/config/prod.env.js". These are exchanged ".clasp.json" and "/config/env.js".
2. Implement "sh script-release.sh prod". Need to login to Google while deploying.

The steps from No3 are the same as the "Deploy to Staging".

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Advanced
### Using Es6 with Apps Script
[Using Es6 with Apps Script](https://www.w3schools.com/js/js_es6.asp)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Documentation
This project includes a `docs` folder with more details on:

1. [Architecture](docs/architecture.md)
2. [Rules-coding](docs/rules-coding.md)

<p align="right">(<a href="#readme-top">back to top</a>)</p>