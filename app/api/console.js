export class Console {
    constructor(element) {
        this.element = element;
        this.messages = [];
        this.maxMessages = 50;
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const entry = {
            time: timestamp,
            message,
            type
        };

        this.messages.push(entry);

        if (this.messages.length > this.maxMessages) {
            this.messages.shift();
        }

        this.render();
    }

    error(message) {
        this.log(message, 'error');
    }

    success(message) {
        this.log(message, 'success');
    }

    clear() {
        this.messages = [];
        this.render();
    }

    render() {
        this.element.innerHTML = this.messages.map(msg => {
            return `<div class="console-entry ${msg.type}">[${msg.time}] ${msg.message}</div>`;
        }).join('');

        this.element.scrollTop = this.element.scrollHeight;
    }
}