// inputSystem.js
window.InputSystem = (function() {
    const keys = {
        ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false,
        KeyA: false, KeyD: false, KeyW: false, KeyS: false,
        Space: false
    };

    function init() {
        window.addEventListener('keydown', (e) => {
            if (keys.hasOwnProperty(e.code)) {
                keys[e.code] = true;
            }
        });
        window.addEventListener('keyup', (e) => {
            if (keys.hasOwnProperty(e.code)) {
                keys[e.code] = false;
            }
        });
    }

    function getMovement() {
        let moveX = 0;
        let moveZ = 0;
        const speed = 5; // units per second

        if (keys.ArrowLeft || keys.KeyA) moveX -= speed;
        if (keys.ArrowRight || keys.KeyD) moveX += speed;
        if (keys.ArrowUp || keys.KeyW) moveZ -= speed;
        if (keys.ArrowDown || keys.KeyS) moveZ += speed;

        return { x: moveX, z: moveZ };
    }

    function getJump() {
        return keys.Space;
    }

    return { init, getMovement, getJump };
})();