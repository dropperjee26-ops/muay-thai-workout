// script.js

async function initDashboard() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();

        renderExercises(data.exercises);
        renderFullSet(data.full_set);

    } catch (error) {
        console.error('Error loading workout data:', error);
    }
}

function renderExercises(exercises) {
    const col1 = document.getElementById('col-1');
    const col2 = document.getElementById('col-2');
    const template = document.getElementById('exercise-card-template');

    exercises.forEach((ex, index) => {
        const clone = template.content.cloneNode(true);
        
        // Fill data
        clone.querySelector('.ex-name').textContent = ex.name;
        
        // Setup visual placeholder (from JSON or default)
        const visualImg = clone.querySelector('.visual-img');
        visualImg.src = ex.visualUrl || 'https://via.placeholder.com/300x200/202020/555555?text=Muay+Thai'; 

        // Set up button link
        const btn = clone.querySelector('.ex-btn');
        btn.addEventListener('click', () => {
            window.location.href = `workout.html?type=single&id=${ex.id}`;
        });

        // Distribute between columns
        if (index % 2 === 0) {
            col1.appendChild(clone);
        } else {
            col2.appendChild(clone);
        }
    });
}

function renderFullSet(fullSet) {
    document.getElementById('set-name').textContent = fullSet.name;
    document.getElementById('set-desc').textContent = fullSet.description;
    
    const fighterImg = document.getElementById('fighter-img');
    // CARTOON FIGHTER PLACEHOLDER: Isse actual image se replace kar lena jab ho
    fighterImg.src = fullSet.fighterUrl || 'https://via.placeholder.com/400x600/000000/FF7800?text=CARTOON+FIGHTER';

    const startBtn = document.getElementById('start-set-btn');
    startBtn.addEventListener('click', () => {
        window.location.href = `workout.html?type=set`;
    });
}

// Start the page
initDashboard();
