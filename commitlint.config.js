/**
 * Messages de commit au format « conventional commits », rédigés en français.
 * Exemple : feat(web): ajout du sélecteur d'emojis
 */
export default {
  extends: ['@commitlint/config-conventional'],
  ignores: [(message) => message.startsWith('Fusion de la branche')],
  rules: {
    // Le sujet est écrit en français, on ne force pas la casse.
    'subject-case': [0],
    'body-max-line-length': [1, 'always', 100],
  },
};
