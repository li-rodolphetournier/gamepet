import {mountGamePet} from './widget.ts';
import {readDemoConfig} from './demo-storage.ts';
mountGamePet(readDemoConfig());
