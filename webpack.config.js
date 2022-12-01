/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path');
const GasPlugin = require('gas-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  mode: 'development',
  entry: './src/index.ts',
  devtool: false,
  output: {
    filename: '[name].bundle.js',
    path: path.join(__dirname, 'dist')
  },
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
};
