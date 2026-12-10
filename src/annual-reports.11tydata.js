const { annualArchive } = require("./lib/annual-report-utils.cjs");

module.exports = {
  eleventyComputed: {
    annualArchive: (data) => annualArchive(data?.reports),
  },
};
