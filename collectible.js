// collectible.js
const CollectibleSystem = function() {
    const collectibles = [];
    const collectibleRadius = 0.2;
    let collectibleSpawnChance = 0.6; // 60% chance to spawn collectible on new platform

    // Collectible types with their point values
    const collectibleTypes = [
        { name: 'collectible', points: 1, color: 0xffd700 },  // Gold coin - 1 point
        { name: 'collectible-silver', points: 2, color: 0xc0c0c0 },  // Silver coin - 2 points
        { name: 'collectible-bronze', points: 1, color: 0xcd7f32 },  // Bronze coin - 1 point
        { name: 'jewel', points: 5, color: 0xe91e63 }  // Jewel - 5 points (rare)
    ];

    function getPlatformSystem() {
        return window.platformSystem;
    }

    function spawnCollectibleOnPlatform(platform) {
        const bounds = platform.bounds;

        // Add some padding from edges
        const padding = 0.5;
        const x = THREE.MathUtils.randFloat(bounds.min.x + padding, bounds.max.x - padding);
        const z = THREE.MathUtils.randFloat(bounds.min.z + padding, bounds.max.z - padding);

        // Position on TOP of the platform
        const y = bounds.max.y + 0.3;

        // Select a random collectible type (jewel is rarer)
        const rand = Math.random();
        let collectibleType;
        if (rand < 0.1) {
            collectibleType = collectibleTypes[3]; // Jewel (10%)
        } else if (rand < 0.4) {
            collectibleType = collectibleTypes[1]; // Silver (30%)
        } else {
            collectibleType = collectibleTypes[Math.floor(Math.random() * 3)]; // Gold/Bronze (60%)
        }

        // Create collectible group
        const collectibleGroup = new THREE.Group();

        // Load and add the 3D collectible model from cache
        if (window.modelsCache && window.modelsCache[collectibleType.name]) {
            const collectibleModel = window.modelsCache[collectibleType.name].clone();
            collectibleModel.scale.set(1.0, 1.0, 1.0);

            collectibleModel.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            collectibleGroup.add(collectibleModel);
        } else {
            // Fallback to colored box
            console.warn(`Collectible model '${collectibleType.name}' not found, using fallback`);

            const geometry = new THREE.BoxGeometry(0.3, 0.3, 0.08);
            const material = new THREE.MeshStandardMaterial({
                color: collectibleType.color,
                emissive: collectibleType.color,
                emissiveIntensity: 0.6
            });
            const mesh = new THREE.Mesh(geometry, material);
            collectibleGroup.add(mesh);
        }

        // Store points value on the collectible
        collectibleGroup.userData.points = collectibleType.points;

        collectibleGroup.position.set(x, y, z);
        window.scene.add(collectibleGroup);

        collectibles.push({
            mesh: collectibleGroup,
            position: new THREE.Vector3(x, y, z),
            radius: collectibleRadius,
            points: collectibleType.points
        });
    }

    // Public method to call when a new platform is generated
    function onPlatformGenerated(platform) {
        // Don't spawn collectibles on the very first platform (player spawn area at x=0)
        // Allow on platforms after x > 6 to give some room

        // Random chance to spawn a collectible on this platform (increased)
        if (Math.random() < collectibleSpawnChance && platform.bounds.max.x > 6) {
            spawnCollectibleOnPlatform(platform);
        }
    }

    function update(deltaTime) {
        // Slowly rotate and clean up collectibles
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            c.mesh.rotation.y += deltaTime * 0.5;
            c.mesh.rotation.x += deltaTime * 0.3;
        }
    }

    function checkCollection(playerPos, playerRadius = 0.35) {
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            const distance = playerPos.distanceTo(c.position);
            if (distance < playerRadius + c.radius) {
                // Collect item - return the points value
                window.scene.remove(c.mesh);
                collectibles.splice(i, 1);
                return c.points; // Return points instead of true
            }
        }
        return 0; // No collection, return 0 points
    }

    function getCollectibles() {
        return collectibles;
    }

    return { update, checkCollection, getCollectibles, onPlatformGenerated };
};