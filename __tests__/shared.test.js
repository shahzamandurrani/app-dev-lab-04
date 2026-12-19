/**
 * SHARED TEST CASES — Lab 04, Onboarding, Login and Profile
 *
 * These are the tests you can see and run as often as you like. They check that
 * the theme is filled, that every screen renders with the testIDs the handout
 * names, that the store keeps users and the session in AsyncStorage, and that
 * the happy path works: sign up lands on Profile, log out goes back to the
 * logged-out screens. They do NOT check every rule in the handout — your final
 * mark also includes hidden tests that do. A green run here does not mean the
 * lab is finished; read the rules, not just these tests.
 *
 * HOW THE SCREENS ARE RENDERED
 *
 * There is no navigator in the tests. Each screen is rendered on its own inside
 * your own <AuthProvider>, and is given a `navigation` object whose `navigate`
 * and `goBack` are jest mocks — the same two calls the stack hands a screen in
 * the real app.
 *
 * Because App.js swaps the whole set of screens on `user`, a test that follows
 * a user from logged out to logged in renders BOTH sides at once inside one
 * provider and lets the same rule pick between them. That is what `renderAuth`
 * below does.
 *
 * AsyncStorage is replaced with an in-memory version, so every test starts with
 * an empty phone and nothing survives between tests.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';

// ---------------------------------------------------------------------------
// The phone's storage, in memory. Keys and values are strings, exactly as the
// real AsyncStorage stores them, so a bug in your JSON.stringify shows up here
// the same way it would on a device.
// ---------------------------------------------------------------------------
jest.mock(
  '@react-native-async-storage/async-storage',
  () => {
    const store = new Map();
    const api = {
      __store: store,
      getItem: async (key) => (store.has(key) ? store.get(key) : null),
      setItem: async (key, value) => {
        store.set(key, String(value));
      },
      removeItem: async (key) => {
        store.delete(key);
      },
      clear: async () => {
        store.clear();
      },
      getAllKeys: async () => Array.from(store.keys()),
      multiGet: async (keys) => keys.map((k) => [k, store.has(k) ? store.get(k) : null]),
    };
    return { __esModule: true, default: api };
  },
  { virtual: true },
);

// The safe area needs a provider around it in a real app; in a test there is no
// window to measure, so it is a plain passthrough.
jest.mock(
  'react-native-safe-area-context',
  () => {
    const ReactLocal = require('react');
    const { View } = require('react-native');
    const Passthrough = ({ children, style }) => ReactLocal.createElement(View, { style }, children);
    return {
      __esModule: true,
      SafeAreaProvider: Passthrough,
      SafeAreaView: Passthrough,
      SafeAreaInsetsContext: ReactLocal.createContext({ top: 0, bottom: 0, left: 0, right: 0 }),
      useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
      useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
      initialWindowMetrics: {
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      },
    };
  },
  { virtual: true },
);

const AsyncStorage = require('@react-native-async-storage/async-storage').default;

/**
 * Finding your files.
 *
 * Each module is found by its **file name**, anywhere under `src/`, so
 * `src/screens/LoginScreen.js` and a flat `src/LoginScreen.js` grade the same.
 * Only the name is fixed, never the folder.
 *
 * Resolution is lazy on purpose: a missing file fails the cases that need it,
 * and the Q0 case below names it, instead of stopping the whole suite loading.
 */
const SRC = path.join(__dirname, '..', 'src');

const findFile = (base, exts = ['.jsx', '.js']) => {
  const wanted = exts.map((ext) => `${base}${ext}`);
  const hits = [];
  const stack = [SRC];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      continue;
    }
    entries.forEach((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules') stack.push(full);
      } else if (wanted.includes(entry.name)) {
        hits.push(full);
      }
    });
  }
  if (hits.length === 0) {
    throw new Error(
      `could not find ${wanted.join(' or ')} anywhere under src/ — ` +
        'the file name is fixed even though the folder is not',
    );
  }
  hits.sort((a, b) => a.split(path.sep).length - b.split(path.sep).length);
  return hits[0];
};

const modules = {};
const load = (base, exts) => {
  if (!(base in modules)) {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    modules[base] = require(findFile(base, exts));
  }
  return modules[base];
};

const component = (base) => {
  const mod = load(base);
  return mod.default || mod;
};
const named = (base, name) => load(base)[name];
const source = (base) => fs.readFileSync(findFile(base), 'utf8');

const MODULES = [
  'AuthContext',
  'userStore',
  'WelcomeScreen',
  'LoginScreen',
  'SignUpScreen',
  'ForgotPasswordScreen',
  'ProfileScreen',
  'EditProfileScreen',
  'TextField',
  'PrimaryButton',
  'SecondaryButton',
  'FormError',
  'Avatar',
  'GenderPicker',
  'SocialRow',
  'ScreenBackground',
  'colors',
  'metrics',
  'App',
];

const flat = (style) => StyleSheet.flatten(style) || {};
const COLORS = () => named('colors', 'COLORS');
const metric = (name) => named('metrics', name);

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
const nav = () => ({ navigate: jest.fn(), goBack: jest.fn(), setOptions: jest.fn() });

/**
 * Renders `out` while nobody is logged in and `inside` once somebody is, which
 * is the rule App.js follows. The provider is your own AuthProvider, so the
 * swap only happens if your context really sets the user.
 */
const AuthSwitch = ({ out, inside }) => {
  const useAuth = named('AuthContext', 'useAuth');
  const { user, loading } = useAuth();
  if (loading) return <Text testID="app-loading">loading</Text>;
  return user ? inside : out;
};

const renderAuth = async ({ out = null, inside = null } = {}) => {
  const AuthProvider = named('AuthContext', 'AuthProvider');
  await render(
    <AuthProvider>
      <AuthSwitch out={out} inside={inside} />
    </AuthProvider>,
  );
  // the restore() effect runs on mount; wait for it to leave the spinner
  await waitFor(() => expect(screen.queryByTestId('app-loading')).toBeNull());
};

// A user already on the phone, with a session, the way a returning user's
// phone looks. Written straight into storage, not through your code.
const SEED = {
  email: 'ali@mail.com',
  password: 'secret1',
  name: 'Ali Khan',
  dob: '14/02/2001',
  gender: 'Male',
  createdAt: Date.UTC(2024, 0, 3, 9, 0, 0),
};

const seed = async (user = SEED, { session = true } = {}) => {
  AsyncStorage.__store.set('users', JSON.stringify([user]));
  if (session) AsyncStorage.__store.set('session', user.email);
};

const usersInStorage = () => {
  const json = AsyncStorage.__store.get('users');
  return json ? JSON.parse(json) : [];
};

beforeEach(() => {
  AsyncStorage.__store.clear();
});

// Both suites open with this. The workspace pins @testing-library/react-native
// 14, whose `render` and `fireEvent` are ASYNC. Miss an `await` and every UI
// case below fails with "render function has not been called".
test('environment: the async testing-library renders a screen', async () => {
  const WelcomeScreen = component('WelcomeScreen');
  await renderAuth({ out: <WelcomeScreen navigation={nav()} /> });
  expect(screen.toJSON()).toBeTruthy();
});

describe('Q0 the files', () => {
  test('every module the grader needs is somewhere under src/, by name', async () => {
    const missing = MODULES.filter((base) => {
      try {
        findFile(base);
        return false;
      } catch (e) {
        return true;
      }
    });
    expect(missing).toEqual([]);
  });

  test('AuthContext exports AuthProvider and useAuth', async () => {
    expect(typeof named('AuthContext', 'AuthProvider')).toBe('function');
    expect(typeof named('AuthContext', 'useAuth')).toBe('function');
  });

  test('userStore exports its five functions', async () => {
    ['getUsers', 'saveUsers', 'getSession', 'saveSession', 'clearSession'].forEach((fn) =>
      expect(typeof named('userStore', fn)).toBe('function'),
    );
  });
});

describe('Q1 the theme, read out of Figma', () => {
  test('COLORS holds every name the screens use', async () => {
    const c = COLORS();
    [
      'primary',
      'text',
      'textMuted',
      'textSecondary',
      'inputBg',
      'borderFocus',
      'error',
      'divider',
      'tabInactive',
    ].forEach((key) => expect(typeof c[key]).toBe('string'));
    expect(c.primary.toUpperCase()).toBe('#1F41BB');
  });

  test('the input is 64 tall, the button 60, the screen gutter 30', async () => {
    expect(metric('SIZES').inputHeight).toBe(64);
    expect(metric('SIZES').buttonHeight).toBe(60);
    expect(metric('SPACING').gutter).toBe(30);
  });

  test('FONT_SIZES are the six from the Figma file', async () => {
    expect(metric('FONT_SIZES')).toMatchObject({
      headline: 35,
      title: 30,
      subtitle: 20,
      button: 20,
      body: 16,
      small: 14,
    });
  });
});

describe('Q2 the Welcome screen', () => {
  test('its three testIDs are there', async () => {
    const WelcomeScreen = component('WelcomeScreen');
    await renderAuth({ out: <WelcomeScreen navigation={nav()} /> });
    ['welcome-screen', 'welcome-login', 'welcome-register'].forEach((id) =>
      expect(screen.getByTestId(id)).toBeTruthy(),
    );
  });

  test('Login opens Login and Register opens Sign Up', async () => {
    const WelcomeScreen = component('WelcomeScreen');
    const navigation = nav();
    await renderAuth({ out: <WelcomeScreen navigation={navigation} /> });

    await fireEvent.press(screen.getByTestId('welcome-login'));
    expect(navigation.navigate).toHaveBeenCalledWith('Login');

    await fireEvent.press(screen.getByTestId('welcome-register'));
    expect(navigation.navigate).toHaveBeenCalledWith('SignUp');
  });
});

describe('Q3 the Login screen', () => {
  const renderLogin = async () => {
    const LoginScreen = component('LoginScreen');
    const navigation = nav();
    await renderAuth({
      out: <LoginScreen navigation={navigation} />,
      inside: <Text testID="logged-in">logged in</Text>,
    });
    return navigation;
  };

  test('every testID the handout names is there', async () => {
    await renderLogin();
    [
      'login-screen',
      'login-email',
      'login-password',
      'login-forgot',
      'login-submit',
      'login-to-signup',
    ].forEach((id) => expect(screen.getByTestId(id)).toBeTruthy());
  });

  test('the password field is hidden as it is typed', async () => {
    await renderLogin();
    expect(screen.getByTestId('login-password').props.secureTextEntry).toBe(true);
  });

  test('the two links open Forgot Password and Sign Up', async () => {
    const navigation = await renderLogin();
    await fireEvent.press(screen.getByTestId('login-forgot'));
    expect(navigation.navigate).toHaveBeenCalledWith('ForgotPassword');
    await fireEvent.press(screen.getByTestId('login-to-signup'));
    expect(navigation.navigate).toHaveBeenCalledWith('SignUp');
  });

  test('signing in with an empty form shows one red line', async () => {
    await renderLogin();
    await fireEvent.press(screen.getByTestId('login-submit'));
    await waitFor(() => expect(screen.getByTestId('login-error')).toBeTruthy());
    expect(screen.getByTestId('login-error')).toHaveTextContent('Enter your email and password');
  });

  test('the right email and password land on the logged-in side', async () => {
    await seed(SEED, { session: false });
    await renderLogin();
    await fireEvent.changeText(screen.getByTestId('login-email'), SEED.email);
    await fireEvent.changeText(screen.getByTestId('login-password'), SEED.password);
    await fireEvent.press(screen.getByTestId('login-submit'));
    expect(await screen.findByTestId('logged-in')).toBeTruthy();
  });
});

describe('Q4 the Sign Up screen', () => {
  const renderSignUp = async () => {
    const SignUpScreen = component('SignUpScreen');
    const ProfileScreen = component('ProfileScreen');
    const navigation = nav();
    await renderAuth({
      out: <SignUpScreen navigation={navigation} />,
      inside: <ProfileScreen navigation={navigation} />,
    });
    return navigation;
  };

  test('every testID the handout names is there', async () => {
    await renderSignUp();
    [
      'signup-screen',
      'signup-email',
      'signup-password',
      'signup-confirm',
      'signup-submit',
      'signup-to-login',
    ].forEach((id) => expect(screen.getByTestId(id)).toBeTruthy());
  });

  test('a new account is made and signed in at once', async () => {
    await renderSignUp();
    await fireEvent.changeText(screen.getByTestId('signup-email'), 'sara@mail.com');
    await fireEvent.changeText(screen.getByTestId('signup-password'), 'pass123');
    await fireEvent.changeText(screen.getByTestId('signup-confirm'), 'pass123');
    await fireEvent.press(screen.getByTestId('signup-submit'));

    expect(await screen.findByTestId('profile-screen')).toBeTruthy();
    expect(screen.getByTestId('profile-email')).toHaveTextContent('sara@mail.com');
    expect(usersInStorage().map((u) => u.email)).toEqual(['sara@mail.com']);
  });

  test('two passwords that differ stop the sign up', async () => {
    await renderSignUp();
    await fireEvent.changeText(screen.getByTestId('signup-email'), 'sara@mail.com');
    await fireEvent.changeText(screen.getByTestId('signup-password'), 'pass123');
    await fireEvent.changeText(screen.getByTestId('signup-confirm'), 'pass124');
    await fireEvent.press(screen.getByTestId('signup-submit'));

    await waitFor(() => expect(screen.getByTestId('signup-error')).toBeTruthy());
    expect(screen.getByTestId('signup-error')).toHaveTextContent('Passwords do not match');
    expect(usersInStorage()).toEqual([]);
  });
});

describe('Q5 the store', () => {
  test('users go into AsyncStorage as JSON and come back as objects', async () => {
    const saveUsers = named('userStore', 'saveUsers');
    const getUsers = named('userStore', 'getUsers');

    expect(await getUsers()).toEqual([]);
    await saveUsers([SEED]);
    expect(typeof AsyncStorage.__store.get('users')).toBe('string');
    expect(await getUsers()).toEqual([SEED]);
  });

  test('the session is the email of whoever is logged in', async () => {
    const saveSession = named('userStore', 'saveSession');
    const getSession = named('userStore', 'getSession');
    const clearSession = named('userStore', 'clearSession');

    expect(await getSession()).toBeNull();
    await saveSession(SEED.email);
    expect(await getSession()).toBe(SEED.email);
    await clearSession();
    expect(await getSession()).toBeNull();
  });
});

describe('Q6 the Profile screen', () => {
  const renderProfile = async () => {
    const ProfileScreen = component('ProfileScreen');
    const WelcomeScreen = component('WelcomeScreen');
    const navigation = nav();
    await renderAuth({
      out: <WelcomeScreen navigation={navigation} />,
      inside: <ProfileScreen navigation={navigation} />,
    });
    await screen.findByTestId('profile-screen');
    return navigation;
  };

  test('the saved session is logged back in and the screen shows that user', async () => {
    await seed();
    await renderProfile();
    expect(screen.getByTestId('profile-name')).toHaveTextContent('Ali Khan');
    expect(screen.getByTestId('profile-email')).toHaveTextContent('ali@mail.com');
  });

  test('a detail nobody has filled in yet reads Not set', async () => {
    await seed({ ...SEED, name: '', dob: '', gender: '' });
    await renderProfile();
    expect(screen.getByTestId('profile-row-dob')).toHaveTextContent('Not set');
    expect(screen.getByTestId('profile-row-gender')).toHaveTextContent('Not set');
  });

  test('Update Profile opens the Update Profile screen', async () => {
    await seed();
    const navigation = await renderProfile();
    await fireEvent.press(screen.getByTestId('profile-update'));
    expect(navigation.navigate).toHaveBeenCalledWith('EditProfile');
  });

  test('logging out puts the app back on the logged-out side', async () => {
    await seed();
    await renderProfile();
    await fireEvent.press(screen.getByTestId('profile-logout'));
    expect(await screen.findByTestId('welcome-screen')).toBeTruthy();
  });
});

describe('Q7 the Update Profile screen', () => {
  test('its fields open on what the user already has', async () => {
    await seed();
    const EditProfileScreen = component('EditProfileScreen');
    await renderAuth({ inside: <EditProfileScreen navigation={nav()} /> });
    await screen.findByTestId('edit-profile-screen');

    expect(screen.getByTestId('edit-name').props.value).toBe('Ali Khan');
    expect(screen.getByTestId('edit-dob').props.value).toBe('14/02/2001');
    ['edit-name', 'edit-dob', 'gender-male', 'gender-female', 'edit-save', 'edit-cancel'].forEach(
      (id) => expect(screen.getByTestId(id)).toBeTruthy(),
    );
  });

  test('saving a new name keeps it on the phone and shows it on Profile', async () => {
    await seed();
    const EditProfileScreen = component('EditProfileScreen');
    const ProfileScreen = component('ProfileScreen');
    const navigation = nav();
    const AuthProvider = named('AuthContext', 'AuthProvider');
    await render(
      <AuthProvider>
        <AuthSwitch
          inside={
            <>
              <EditProfileScreen navigation={navigation} />
              <ProfileScreen navigation={navigation} />
            </>
          }
          out={<Text testID="logged-out">logged out</Text>}
        />
      </AuthProvider>,
    );
    await screen.findByTestId('edit-profile-screen');

    await fireEvent.changeText(screen.getByTestId('edit-name'), 'Ali R Khan');
    await fireEvent.press(screen.getByTestId('edit-save'));

    await waitFor(() => expect(screen.getByTestId('profile-name')).toHaveTextContent('Ali R Khan'));
    expect(usersInStorage()[0].name).toBe('Ali R Khan');
  });
});

describe('Q8 App.js', () => {
  test('it holds both sets of screens and picks between them on `user`', async () => {
    const src = source('App');
    expect(src).toMatch(/NavigationContainer/);
    ['Welcome', 'Login', 'SignUp', 'ForgotPassword', 'EditProfile'].forEach((name) =>
      expect(src).toMatch(new RegExp(`name\\s*=\\s*["']${name}["']`)),
    );
    expect(src).toMatch(/user\s*\?/);
  });
});
