// collectible.js
const CollectibleSystem = function() {
    const collectibles = [];
    const collectibleRadius = 0.2;
    const spawnInterval = 3; // seconds
    let timeSinceLastSpawn = 0;
    const collectibleHeight = 1;

    function getPlatformSystem() {
        return window.platformSystem;
    }

    function spawnCollectible() {
        const platformSystem = getPlatformSystem();
        if (!platformSystem) return;
        const platforms = platformSystem.getPlatforms();
        if (!platforms || platforms.length === 0) return;

        // Select a random platform
        const platformIndex = Math.floor(Math.random() * platforms.length);
        const platform = platforms[platformIndex];
        const bounds = platform.bounds;

        // Add some padding from edges to make collectibles easier to reach
        const padding = 0.5;
        const x = THREE.MathUtils.randFloat(bounds.min.x + padding, bounds.max.x - padding);
        const z = THREE.MathUtils.randFloat(bounds.min.z + padding, bounds.max.z - padding);

        // Use a coin-shaped thin box
        const geometry = new THREE.BoxGeometry(0.3, 0.3, 0.08);

        // Gold/coin color variations
        const goldColors = [0xffd700, 0xffc107, 0xffa000, 0xffe082];
        const goldColor = goldColors[Math.floor(Math.random() * goldColors.length)];

        const material = new THREE.MeshStandardMaterial({
            color: goldColor,
            emissive: goldColor,
            emissiveIntensity: 0.6  // Bright glow for visibility
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, collectibleHeight, z);
        mesh.castShadow = true;
        window.scene.add(mesh);

        collectibles.push({
            mesh,
            position: new THREE.Vector3(x, collectibleHeight, z),
            radius: collectibleRadius
        });
    }

    function update(deltaTime) {
        timeSinceLastSpawn += deltaTime;
        if (timeSinceLastSpawn >= spawnInterval) {
            spawnCollectible();
            timeSinceLastSpawn = 0;
        }

        // Slowly rotate collectibles
        for (const c of collectibles) {
            c.mesh.rotation.y += deltaTime * 0.5;
            c.mesh.rotation.x += deltaTime * 0.3;
        }
    }

    function checkCollection(playerPos, playerRadius = 0.35) {
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            const distance = playerPos.distanceTo(c.position);
            if (distance < playerRadius + c.radius) {
                // Collect item
                window.scene.remove(c.mesh);
                collectibles.splice(i, 1);
                return true;
            }
        }
        return false;
    }

    function getCollectibles() {
        return collectibles;
    }

    return { update, checkCollection, getCollectibles };
};