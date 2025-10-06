document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('workOrderForm');
    const toast = document.getElementById('toast');
    
    // Inicialización del Reconocimiento de Voz
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'es-ES'; // Asegura el idioma español
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        let activeBtn = null;

        document.querySelectorAll('.voice-btn').forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.dataset.target;
                const targetInput = document.getElementById(targetId);
                
                // Detiene cualquier reconocimiento anterior
                if (activeBtn) {
                   recognition.stop();
                   activeBtn.classList.remove('listening');
                }
                
                // Establece el nuevo botón activo
                activeBtn = button;
                button.classList.add('listening');

                recognition.start();

                recognition.onresult = function(event) {
                    const speechResult = event.results[0][0].transcript;
                    // Capitaliza la primera letra de la transcripción para un mejor formato
                    targetInput.value = speechResult.charAt(0).toUpperCase() + speechResult.slice(1);
                }

                recognition.onspeechend = function() {
                    // Se detiene al terminar de hablar
                    recognition.stop();
                }
                
                recognition.onend = function() {
                     // Limpieza después de que la API finaliza
                     if(activeBtn) {
                        activeBtn.classList.remove('listening');
                        activeBtn = null;
                     }
                }

                recognition.onerror = function(event) {
                    console.error('Error de reconocimiento de voz:', event.error);
                    if(activeBtn) {
                        activeBtn.classList.remove('listening');
                        activeBtn = null;
                    }
                    if (event.error === 'not-allowed') {
                        alert('Acceso al micrófono denegado. Por favor, permite el acceso en la configuración de tu navegador (debe ser HTTPS).');
                    }
                }
            });
        });

    } else {
        console.warn('El Reconocimiento de Voz no es compatible con este navegador.');
        // Oculta los botones de voz si la API no está disponible
        document.querySelectorAll('.voice-btn').forEach(button => button.style.display = 'none');
    }

    // Lógica de Envío por Mail
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(form);
        let mailBody = "Detalles del Pedido:\n\n";

        for (let [key, value] of formData.entries()) {
            if (value) { // Solo incluye campos con valor
                mailBody += `${key}: ${value}\n`;
            }
        }
        
        const subject = `Pedido de Trabajo - ${formData.get('TÍTULO DEL LIBRO') || 'Nuevo Pedido'}`;
        
        // Muestra el mensaje Toast
        toast.classList.remove('opacity-0');
        setTimeout(() => {
            toast.classList.add('opacity-0');
        }, 3000);

        // Abre el cliente de correo
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
    });
});