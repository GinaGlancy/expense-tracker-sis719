module.exports = {
  forbidden: [
    {
      name: 'domain-independent',
      from: { path: '^src/domain' },
      to: { path: '^src/(application|adapters|infrastructure)' },
    },
    {
      name: 'application-independent',
      from: { path: '^src/application' },
      to: { path: '^src/(adapters|infrastructure)' },
    },
    {
      name: 'adapters-independent',
      from: { path: '^src/adapters' },
      to: { path: '^src/infrastructure' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
