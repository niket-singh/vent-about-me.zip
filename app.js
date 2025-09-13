// Venting App JavaScript
class VentingApp {
    constructor() {
        this.complaintCount = 0;
        this.currentQuoteIndex = 0;
        this.clickCount = 0;
        this.quotes = [
            '"A friend in need is a friend who complains" - Anonymous',
            '"Keep your friends close, and your complaints closer" - Sun Tzu (probably)',
            '"Behind every friendship is someone who\'s secretly annoyed" - Wise Person',
            '"Complaints are just hugs in disguise" - Definitely Not Me'
        ];
        this.complaintLevels = [
            { value: 1, label: "Mildly Annoyed", emoji: "😐" },
            { value: 2, label: "Pretty Bothered", emoji: "😒" },
            { value: 3, label: "Seriously?", emoji: "😠" },
            { value: 4, label: "I'm Done", emoji: "😡" },
            { value: 5, label: "Friendship Over", emoji: "🤬" }
        ];
        this.errorMessages = {
            name_required: "Come on, own your complaints!",
            email_invalid: "That email looks faker than your excuses",
            complaint_required: "You came this far... spill the tea!",
            category_required: "Pick a category, we're not mind readers!",
            emailjs_error: "Oops! Even our complaints are broken 😅"
        };
        
        this.init();
    }

    init() {
        this.initEmailJS();
        this.setupEventListeners();
        this.startQuoteRotation();
        this.updateComplaintCounter();
        this.setupSlider();
    }

    initEmailJS() {
        // Initialize EmailJS - User needs to replace these with their actual credentials
        emailjs.init({
            publicKey: "O3EEEg_1KswlH-sWA", // Replace with your actual public key
        });
    }

    setupEventListeners() {
        // Category buttons
        const categoryBtns = document.querySelectorAll('.category-btn');
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleCategoryClick(e));
        });

        // Form submission
        const form = document.getElementById('complaintForm');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Complaint level slider
        const slider = document.getElementById('complaintLevel');
        if (slider) {
            slider.addEventListener('input', (e) => this.updateSlider(e));
            slider.addEventListener('change', (e) => this.updateSlider(e));
        }

        // File upload
        const fileInput = document.getElementById('evidence');
        fileInput.addEventListener('change', (e) => this.handleFileUpload(e));

        // Submit another button
        const submitAnotherBtn = document.getElementById('submitAnother');
        submitAnotherBtn.addEventListener('click', () => this.resetForm());

        // Easter egg - multiple clicks on title
        const heroTitle = document.querySelector('.hero-title');
        heroTitle.addEventListener('click', () => this.handleTitleClick());

        // Form validation
        this.setupFormValidation();

        // Category dropdown sync
        const categorySelect = document.getElementById('complaintCategory');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => this.handleDropdownChange(e));
        }
    }

    handleCategoryClick(e) {
        const clickedBtn = e.currentTarget;
        const category = clickedBtn.dataset.category;
        
        // Remove selected class from all buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Add selected class to clicked button
        clickedBtn.classList.add('selected');
        
        // Update the form dropdown
        const select = document.getElementById('complaintCategory');
        if (select) {
            select.value = category;
        }
        
        // Scroll to form
        const formSection = document.querySelector('.complaint-form');
        if (formSection) {
            formSection.scrollIntoView({
                behavior: 'smooth'
            });
        }

        // Add click animation
        clickedBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            clickedBtn.style.transform = '';
        }, 150);
    }

    handleDropdownChange(e) {
        const selectedValue = e.target.value;
        
        // Remove selected class from all category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Add selected class to matching button
        if (selectedValue) {
            const matchingBtn = document.querySelector(`.category-btn[data-category="${selectedValue}"]`);
            if (matchingBtn) {
                matchingBtn.classList.add('selected');
            }
        }
    }

    updateSlider(e) {
        const value = parseInt(e.target.value);
        const level = this.complaintLevels[value - 1];
        
        if (!level) return;
        
        const emojiElement = document.getElementById('levelEmoji');
        const textElement = document.getElementById('levelText');
        
        if (emojiElement && textElement) {
            emojiElement.textContent = level.emoji;
            textElement.textContent = level.label;
            
            // Add bounce animation
            emojiElement.style.transform = 'scale(1.2)';
            setTimeout(() => {
                emojiElement.style.transform = 'scale(1)';
            }, 200);
        }
    }

    setupSlider() {
        // Initialize slider with default value
        const slider = document.getElementById('complaintLevel');
        if (slider) {
            // Set initial value and trigger update
            slider.value = '3';
            this.updateSlider({ target: slider });
        }
    }

    handleFileUpload(e) {
        const files = e.target.files;
        const fileLabel = document.querySelector('.file-text');
        
        if (!fileLabel) return;
        
        if (files.length > 0) {
            const fileNames = Array.from(files).map(file => file.name);
            if (files.length === 1) {
                fileLabel.textContent = `Selected: ${fileNames[0]}`;
            } else {
                fileLabel.textContent = `${files.length} files selected`;
            }
            fileLabel.style.color = 'var(--color-success)';
        } else {
            fileLabel.textContent = 'Drop your receipts here';
            fileLabel.style.color = '';
        }
    }

    setupFormValidation() {
        const inputs = document.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.addEventListener('blur', (e) => this.validateField(e.target));
            input.addEventListener('input', (e) => this.clearFieldError(e.target));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove existing error
        this.clearFieldError(field);

        switch (field.type) {
            case 'email':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Email is required for proper revenge plotting';
                } else if (!this.isValidEmail(value)) {
                    isValid = false;
                    errorMessage = this.errorMessages.email_invalid;
                }
                break;
            default:
                if (field.tagName === 'TEXTAREA' && !value && field.required) {
                    isValid = false;
                    errorMessage = this.errorMessages.complaint_required;
                }
                break;
        }

        if (field.tagName === 'SELECT' && !value && field.required) {
            isValid = false;
            errorMessage = this.errorMessages.category_required;
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    showFieldError(field, message) {
        field.style.borderColor = 'var(--color-error)';
        
        let errorDiv = field.parentNode.querySelector('.error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            field.parentNode.appendChild(errorDiv);
        }
        
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }

    clearFieldError(field) {
        field.style.borderColor = '';
        const errorDiv = field.parentNode.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.classList.remove('show');
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        // Validate all fields
        const inputs = form.querySelectorAll('.form-control');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });

        if (!isFormValid) {
            this.showFormError('Please fix the errors above before submitting');
            return;
        }

        // Show loading state
        this.setLoadingState(true);
        
        try {
            // Prepare email data
            const emailData = {
                user_name: formData.get('userName') || 'Anonymous Coward',
                user_email: formData.get('userEmail'),
                complaint_category: this.getCategoryName(formData.get('complaintCategory')),
                complaint_level: this.getLevelName(parseInt(formData.get('complaintLevel'))),
                complaint_text: formData.get('complaintText'),
                submission_date: new Date().toLocaleString(),
                evidence_count: document.getElementById('evidence').files.length
            };

            // Send email via EmailJS
            await this.sendEmail(emailData);
            
            // Show success
            this.showSuccess();
            this.updateComplaintCounter(true);
            
        } catch (error) {
            console.error('Error sending complaint:', error);
            this.showFormError(this.errorMessages.emailjs_error);
        } finally {
            this.setLoadingState(false);
        }
    }

    async sendEmail(data) {
        // Replace with your actual service ID and template ID
        const serviceID = 'service_tqtj43b';
        const templateID = 'template_l49428r';
        
        return emailjs.send(serviceID, templateID, data);
    }

    getCategoryName(categoryId) {
        const categories = {
            'no-reply': '📱 They Never Reply to Texts',
            'late': '⏰ Chronic Lateness',
            'movies': '🎬 Terrible Movie Taste',
            'food': '🍕 Steals Food',
            'jokes': '🤡 Too Many Dad Jokes',
            'broke': '💸 Always Broke',
            'other': '😤 Other Crimes Against Humanity'
        };
        return categories[categoryId] || categoryId;
    }

    getLevelName(level) {
        const levelData = this.complaintLevels[level - 1];
        return levelData ? `${levelData.emoji} ${levelData.label}` : level.toString();
    }

    setLoadingState(isLoading) {
        const submitBtn = document.querySelector('.submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        
        if (isLoading) {
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');
            btnText.classList.add('hidden');
            btnLoading.classList.remove('hidden');
        } else {
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            btnText.classList.remove('hidden');
            btnLoading.classList.add('hidden');
        }
    }

    showSuccess() {
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.classList.add('show');
            
            // Trigger confetti animation
            this.triggerConfetti();
        }
    }

    triggerConfetti() {
        const confetti = document.querySelector('.confetti');
        if (confetti) {
            confetti.style.animation = 'none';
            setTimeout(() => {
                confetti.style.animation = 'confetti-fall 3s linear infinite';
            }, 10);
        }
    }

    showFormError(message) {
        // Create or update error message at top of form
        const form = document.getElementById('complaintForm');
        let errorDiv = form.querySelector('.form-error');
        
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'form-error';
            errorDiv.style.cssText = `
                background: rgba(var(--color-error-rgb), 0.1);
                color: var(--color-error);
                padding: var(--space-12);
                border-radius: var(--radius-base);
                margin-bottom: var(--space-16);
                text-align: center;
                border: 1px solid rgba(var(--color-error-rgb), 0.3);
            `;
            form.insertBefore(errorDiv, form.firstChild);
        }
        
        errorDiv.textContent = message;
        errorDiv.classList.add('fade-in');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }

    resetForm() {
        const form = document.getElementById('complaintForm');
        form.reset();
        
        // Clear selected category
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Reset slider
        this.setupSlider();
        
        // Reset file upload text
        const fileText = document.querySelector('.file-text');
        if (fileText) {
            fileText.textContent = 'Drop your receipts here';
            fileText.style.color = '';
        }
        
        // Clear any errors
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
        });
        
        // Hide success message
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.classList.remove('show');
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    startQuoteRotation() {
        setInterval(() => {
            this.rotateQuote();
        }, 5000); // Change quote every 5 seconds
    }

    rotateQuote() {
        const quoteElement = document.getElementById('rotatingQuote');
        if (!quoteElement) return;
        
        quoteElement.style.opacity = '0';
        
        setTimeout(() => {
            this.currentQuoteIndex = (this.currentQuoteIndex + 1) % this.quotes.length;
            quoteElement.textContent = this.quotes[this.currentQuoteIndex];
            quoteElement.style.opacity = '1';
        }, 250);
    }

    updateComplaintCounter(increment = false) {
        if (increment) {
            this.complaintCount++;
        }
        
        const counterElement = document.getElementById('complaintCounter');
        if (counterElement) {
            counterElement.textContent = this.complaintCount;
            
            if (increment) {
                // Add bounce animation
                counterElement.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    counterElement.style.transform = 'scale(1)';
                }, 200);
            }
        }
    }

    handleTitleClick() {
        this.clickCount++;
        const title = document.querySelector('.hero-title');
        
        if (this.clickCount >= 5) {
            // Easter egg - show special message
            title.classList.add('easter-egg');
            title.textContent = 'OK OK, I get it, you REALLY want to complain! 😅';
            
            setTimeout(() => {
                title.classList.remove('easter-egg');
                title.textContent = 'Got a Beef with Me? Spill the Tea! ☕';
                this.clickCount = 0;
            }, 3000);
        } else if (this.clickCount >= 3) {
            title.classList.add('easter-egg');
            setTimeout(() => {
                title.classList.remove('easter-egg');
            }, 500);
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new VentingApp();
});

// Add some fun console messages
console.log('🔥 Welcome to the Venting App! 🔥');
console.log('📝 Ready to receive complaints...');
console.log('💡 Tip: Click the title 5 times for a surprise!');