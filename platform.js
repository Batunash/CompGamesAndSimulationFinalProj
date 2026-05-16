// platform.js
const PlatformSystem = function(sceneRef) {
    const platforms = [];
    // Platform property ranges (min, max)
    const platformWidthRange = { min: 2, max: 4 };
    const platformDepthRange = { min: 2, max: 4 };
    const platformHeightRange = { min: 0.1, max: 0.3 };
    const gapSizeRange = { min: 2, max: 5 }; // Gap between platforms
    const generationDistanceAhead = 20; // Generate platforms when player is this close
    const removalDistanceBehind = -10;  // Remove platforms when player is this far behind

    function generatePlatform(x, z) {
        // Randomize platform properties within ranges
        const width = THREE.MathUtils.randFloat(
            platformWidthRange.min,
            platformWidthRange.max
        );
        const depth = THREE.MathUtils.randFloat(
            platformDepthRange.min,
            platformDepthRange.max
        );
        const height = THREE.MathUtils.randFloat(
            platformHeightRange.min,
            platformHeightRange.max
        );

        const geometry = new THREE.BoxGeometry(width, height, depth);

        // Random grass color variation for visual interest
        const grassColors = [0x7cb342, 0x689f38, 0x558b2f, 0x4caf50, 0x8bc34a];
        const grassColor = grassColors[Math.floor(Math.random() * grassColors.length)];

        const material = new THREE.MeshStandardMaterial({
            color: grassColor,
            emissive: grassColor,
            emissiveIntensity: 0.15
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, height / 2, z);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        sceneRef.add(mesh);

        return {
            mesh,
            bounds: {
                min: new THREE.Vector3(
                    x - width / 2,
                    0,
                    z - depth / 2
                ),
                max: new THREE.Vector3(
                    x + width / 2,
                    height,
                    z + depth / 2
                )
            }
        };
    }

    function init() {
        // Generate initial platforms
        let x = 0;
        for (let i = 0; i < 5; i++) {
            const platform = generatePlatform(x, 0);
            platforms.push(platform);
            // Update x for next platform: current platform's max x + a gap
            const gap = THREE.MathUtils.randFloat(gapSizeRange.min, gapSizeRange.max);
            x = platform.bounds.max.x + gap;
        }
    }

    function update(playerPositionX) {
        // Generate new platforms ahead if needed
        if (platforms.length > 0) {
            const furthestPlatform = platforms[platforms.length - 1];
            if (playerPositionX > furthestPlatform.bounds.max.x - generationDistanceAhead) {
                // Generate new platform with gap from last platform
                const lastPlatform = platforms[platforms.length - 1];
                const gap = THREE.MathUtils.randFloat(gapSizeRange.min, gapSizeRange.max);
                const newX = lastPlatform.bounds.max.x + gap;
                const platform = generatePlatform(newX, 0);
                platforms.push(platform);
            }
        }

        // Remove platforms far behind the player
        while (platforms.length > 0 &&
               platforms[0].bounds.max.x < playerPositionX + removalDistanceBehind) {
            const platform = platforms.shift();
            sceneRef.remove(platform.mesh);
        }
    }

    function getPlatforms() {
        return platforms;
    }

    function checkCollision(playerPos, playerRadius = 0.35) {
        for (const platform of platforms) {
            const {min, max} = platform.bounds;
            // Simple AABB sphere collision (approximate)
            if (
                playerPos.x > min.x - playerRadius &&
                playerPos.x < max.x + playerRadius &&
                playerPos.z > min.z - playerRadius &&
                playerPos.z < max.z + playerRadius &&
                playerPos.y > min.y - playerRadius &&
                playerPos.y < max.y + playerRadius
            ) {
                // Check if landing on top (simple)
                if (playerPos.y >= min.y - playerRadius && playerPos.y <= max.y + playerRadius) {
                    // Adjust to sit on top of platform
                    return { collided: true, platform, normal: new THREE.Vector3(0, 1, 0) };
                }
            }
        }
        return { collided: false };
    }

    return { init, update, getPlatforms, checkCollision };
};