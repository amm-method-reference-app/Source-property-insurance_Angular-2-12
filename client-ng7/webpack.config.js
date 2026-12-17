// Webpack 3 build (Angular 7.4 era). JIT compilation; templates inlined by angular2-template-loader.
var path = require('path');
var HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: { polyfills: './src/polyfills.ts', main: './src/main.ts' },
  output: { path: path.resolve(__dirname, 'dist'), filename: '[name].js' },
  resolve: { extensions: ['.ts', '.js'] },
  module: {
    rules: [
      { test: /\.ts$/, use: ['ts-loader', 'angular2-template-loader'] },
      { test: /\.html$/, use: 'raw-loader' }
    ]
  },
  plugins: [new HtmlWebpackPlugin({ template: 'src/index.html' })],
  mode: 'development',
  devServer: { host: '127.0.0.1', port: 4207 }
};
