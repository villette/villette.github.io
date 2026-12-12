import { dom, library } from '@fortawesome/fontawesome-svg-core';
import { faFlag } from '@fortawesome/free-regular-svg-icons';
import {
  faEnvelope,
  faPhone,
  faCertificate,
  faCode,
  faTerminal,
  faDatabase,
  faCog,
  faSearch,
  faFilePdf,
  faCircleNotch,
  faClock,
} from '@fortawesome/free-solid-svg-icons';
import {
  faPhp,
  faJsSquare,
  faDocker,
  faLinkedinIn,
  faDrupal,
  faGithub,
  faFacebookF,
} from '@fortawesome/free-brands-svg-icons';

export default () => {
  library.add(
    faEnvelope,
    faPhone,
    faFlag,
    faCertificate,
    faCode,
    faTerminal,
    faDatabase,
    faCog,
    faSearch,
    faFilePdf,
    faCircleNotch,
    faClock,
    faPhp,
    faJsSquare,
    faDocker,
    faLinkedinIn,
    faDrupal,
    faGithub,
    faFacebookF,
  );

  dom.i2svg();
};
