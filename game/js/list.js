/* Which files of the engine the game and its lessons need, in the order they load. Read by js/load.js, by the lesson page and by tools/lower.mjs. */
(function (root) {
  var L = {
    /** The game in 3D. */
    ENGINE: ['vendor/three.js', 'rig/skin.js', 'rig/form.js', 'rig/post.js', 'rig/pace.js', 'rig/stage.js', 'rig/hands.js', 'rig/gear/kit.js', 'rig/gear/hall.js', 'rig/gear/folk.js', 'rig/gear/walker.js', 'rig/gear/tool-control.js', 'rig/gear/torque.js', 'rig/gear/safety-wire.js'],
    /** What a lesson page loads as well. */
    LESSON: ['rig/record.js', 'rig/words.js', 'rig/chart.js', 'rig/cite.js', 'rig/do.js', 'rig/deep.js', 'rig/play.js', 'rig/sound.js', 'rig/after.js'],
    SLUGS: ['tool-control', 'torque', 'safety-wire']
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.GAME_LIST = L;
})(this);
