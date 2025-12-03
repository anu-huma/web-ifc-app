import nextTranspileModules from 'next-transpile-modules';

const withTM = nextTranspileModules;

const nextConfig = {
  webpack: (config, { isServer }) => {
    // WASM files
    config.module?.rules?.push({
      test: /\.wasm$/,
      type: 'asset/resource',
      generator: {
        filename: 'static/chunks/[hash][ext][query]',
      },
    });

    // Tailwind CSS
    config.module?.rules?.push({
      test: /\.css$/,
      use: [
        'style-loader',
        'css-loader',
        'postcss-loader',
      ],
    });

    // Ensure `.mjs` files are treated as JavaScript modules
    config.module?.rules?.push({
      test: /\.(worker\.(mjs|ts|js))$/,
      use: {
        loader: 'worker-loader',
        options: {
          filename: 'static/[hash].mjs',
          publicPath: '/_next/static/',
          esModule: true,  // Explicitly ensure it's handled as an ES module
        },
      },
    });
    
    // Client-side configuration
    if (!isServer) {
      config.output = {
        ...config.output,
        globalObject: 'self',
      };

      config.resolve = {
        ...config.resolve,
        fallback: {
          ...config.resolve?.fallback,
          fs: false,
          path: false,
          worker_threads: false,
          net: false,
          tls: false,
        },
      };
    }

    return config;
  },
  output: 'standalone',
  outputFileTracingExcludes: {
    '*': ['**/.DS_Store'],
  },
  async headers() {
    return [
      {
        source: '/worker/:path*',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
        ],
      },
    ];
  },
};

export default withTM(['web-ifc-viewer', 'web-ifc'])(nextConfig);
