const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const sourcePath = path.resolve(__dirname, 'src/main/assets/js');
const govukFrontend = require(path.resolve(__dirname, 'webpack/govukFrontend'));
const scss = require(path.resolve(__dirname, 'webpack/scss'));
const HtmlWebpack = require(path.resolve(__dirname, 'webpack/htmlWebpack'));

const devMode = process.env.NODE_ENV !== 'production';
const fileNameSuffix = devMode ? '-dev' : '.[contenthash]';
const filename = `[name]${fileNameSuffix}.js`;

const outputPath = path.resolve(__dirname, 'src/main/public');

module.exports = {
  context: path.resolve(__dirname),
  mode: devMode ? 'development' : 'production',
  infrastructureLogging: { level: 'error' },

  entry: path.resolve(sourcePath, 'index.ts'),

  output: {
    path: outputPath,
    publicPath: devMode ? '/' : '',
    filename,
  },

  resolve: {
    extensions: ['.ts', '.js'],
  },

  module: {
    rules: [
      ...((scss && scss.rules) || []),
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.s[ac]ss$/i,
        use: [
          MiniCssExtractPlugin.loader,
          { loader: 'css-loader', options: { importLoaders: 2, sourceMap: true } },
          { loader: 'postcss-loader', options: { sourceMap: true } },
          { loader: 'resolve-url-loader', options: { sourceMap: true } },
          { loader: 'sass-loader', options: { sourceMap: true } },
        ],
      },
    ],
  },

  plugins: [
    ...((govukFrontend && govukFrontend.plugins) || []),
    ...((scss && scss.plugins) || []),
    ...((HtmlWebpack && HtmlWebpack.plugins) || []),
    new MiniCssExtractPlugin({
      filename: `[name]${devMode ? '-dev' : '.[contenthash]'}.css`,
      ignoreOrder: false,
    }),
  ],

  watchOptions: {
    poll: 1000,
    aggregateTimeout: 300,
    followSymlinks: false,
    ignored: [
      '**/node_modules/**',
      '**/.yarn/**',
      path.join(outputPath, '/**'),
      'C:/DumpStack.log.tmp',
      'C:\\DumpStack.log.tmp',
      'C:/hiberfil.sys',
      'C:\\hiberfil.sys',
      'C:/swapfile.sys',
      'C:\\swapfile.sys',
      'C:/pagefile.sys',
      'C:\\pagefile.sys',
    ],
  },
};