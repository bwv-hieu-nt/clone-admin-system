/* eslint-disable @typescript-eslint/no-var-requires */
const glob = require('glob');
const path = require('path');
const GasPlugin = require('gas-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

function getEntries(pattern, folder) {
  const entries = {};
  glob.sync(pattern).forEach((file) => {
    if (file.includes(folder)) {
      const outputFileKey = path.basename(file);
      if (!outputFileKey.includes('.d.ts')) {
        entries[outputFileKey.replace('.ts', '')] = path.join(__dirname, file);
      }
    }
  });
  return entries;
}

var config = {
  mode: 'development',
  devtool: false,
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader'
      },
    ],
  },
  resolve: {
    extensions: [
      '.ts'
    ]
  },
}

var defaultConfig = Object.assign({}, config, {
  name: 'default',
  entry: './src/index.ts',
  output: {
    filename: '[name].bundle.js',
    path: path.join(__dirname, 'dist')
  },
  plugins: [
    new GasPlugin(),
    new CopyPlugin({
      patterns: [
        { from: './src/appsscript.json', to: './' },
        { from: './src/views', to: './views' },
        { from: './src/public', to: './public' },
      ]
    }),
  ]
});

var servicesConfig = Object.assign({}, config, {
  name: 'default',
  entry: getEntries('./src/**/*.ts', 'src/services'),
  output: {
    filename: '[name].bundle.js',
    path: path.join(__dirname, 'dist/services')
  },
  plugins: [new GasPlugin()]
});

module.exports = [
  defaultConfig, servicesConfig
];
