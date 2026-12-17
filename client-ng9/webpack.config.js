// Webpack 4 + @ngtools/webpack 9 (Ivy AOT). Needs NODE_OPTIONS=--openssl-legacy-provider on Node 17+.
var path = require('path');
var HtmlWebpackPlugin = require('html-webpack-plugin');
var ngtools = require('@ngtools/webpack');

module.exports = {
  mode: 'production',
  entry: { main: './src/main.ts' },
  output: { path: path.resolve(__dirname, 'dist'), filename: '[name].js', chunkFilename: '[name].chunk.js' },
  resolve: { extensions: ['.ts', '.js'] },
  module: {
    rules: [
      { test: /\.ts$/, loader: '@ngtools/webpack' },
      { test: /\.html$/, loader: 'raw-loader' }
    ]
  },
  plugins: [
    new ngtools.AngularCompilerPlugin({ tsConfigPath: './tsconfig.app.json', entryModule: './src/app/app.module#AppModule', skipCodeGeneration: false }),
    new HtmlWebpackPlugin({ template: 'src/index.html' })
  ],
  devServer: { host: '127.0.0.1', port: 4209 }
};
