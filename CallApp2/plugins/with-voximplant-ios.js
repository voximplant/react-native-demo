const { withPodfile } = require('@expo/config-plugins');

const VOXIMPLANT_CORE_POD =
  "  pod 'VoximplantCore', :podspec => 'https://github.com/voximplant/ios-sdk-releases/releases/download/3.3.0/VoximplantCore.podspec'";

/**
 * @param {import('@expo/config-plugins').ExpoConfig} config
 */
const withVoximplantIos = (config) => {
  return withPodfile(config, (podfileConfig) => {
    const { contents } = podfileConfig.modResults;
    if (contents.includes('VoximplantCore')) {
      return podfileConfig;
    }

    podfileConfig.modResults.contents = contents.replace(
      /(config = use_native_modules!\([^)]*\)\n)/,
      `$1\n${VOXIMPLANT_CORE_POD}\n`
    );
    return podfileConfig;
  });
};

module.exports = withVoximplantIos;