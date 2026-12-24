// A text that depends on something you chose earlier: by('maat', {luna: 'This.', doemsnor: 'That.'}). Before you chose, it
// is the first one. all, about: every version and what it depends on, for the tests.
export const by = (key, versions) => Object.assign(choice => versions[choice?.[key]] ?? Object.values(versions)[0], {all: Object.values(versions), about: [key, Object.keys(versions)]});
