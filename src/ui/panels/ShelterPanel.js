import { EventBus } from '../../core/EventBus.js';
import { Panel } from '../Panel.js';

export class ShelterPanel extends Panel {
  build() {
    this.window(240, 116, 'Shelter');
    this.text(12, 27, 'Sleep from dusk until 06:00. You wake healed and rested, but hungry and thirsty. It also keeps out rain and cold.', 'bone', 216);
    this.button(12, 68, 216, 'Sleep until morning', () => this.leave('player:sleep'));
    this.button(12, 90, 104, 'Pack up', () => this.leave('placed:pack', this.data.thing));
    this.button(124, 90, 104, 'Leave', () => this.menu.close());
  }

  leave(event, data) {
    this.menu.close();
    EventBus.emit(event, data);
  }
}
