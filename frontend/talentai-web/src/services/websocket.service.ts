// src/services/websocket.service.ts
import { Client, Message, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
    private client: Client | null = null;
    private subscriptions: Map<string, StompSubscription> = new Map();
    private messageHandlers: Map<string, (message: any) => void> = new Map();

    connect(token: string, userId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const socket = new SockJS(`http://localhost:8089/ws?token=${token}`);

            this.client = new Client({
                webSocketFactory: () => socket,
                debug: (str) => console.log('STOMP:', str),
                onConnect: () => {
                    console.log('✅ WebSocket connecté');

                    // S'abonner aux messages privés
                    this.subscribe(`/user/${userId}/queue/messages`, (message) => {
                        const data = JSON.parse(message.body);
                        this.handleMessage('private', data);
                    });

                    // S'abonner aux accusés de lecture
                    this.subscribe(`/user/${userId}/queue/read-receipts`, (message) => {
                        const data = JSON.parse(message.body);
                        this.handleMessage('read', data);
                    });

                    resolve();
                },
                onStompError: (frame) => {
                    console.error('❌ STOMP Error:', frame);
                    reject(new Error('Erreur de connexion STOMP'));
                },
                onDisconnect: () => {
                    console.log('🔴 WebSocket déconnecté');
                }
            });

            this.client.activate();
        });
    }

    subscribe(destination: string, callback: (message: Message) => void): void {
        if (!this.client || !this.client.connected) {
            console.warn('⚠️ Client non connecté, abonnement différé');
            return;
        }

        const subscription = this.client.subscribe(destination, callback);
        this.subscriptions.set(destination, subscription);
    }

    sendMessage(destination: string, payload: any): void {
        if (!this.client || !this.client.connected) {
            console.error('❌ Client non connecté');
            return;
        }

        this.client.publish({
            destination,
            body: JSON.stringify(payload)
        });
    }

    sendChatMessage(message: any): void {
        this.sendMessage('/app/chat.sendMessage', message);
    }

    sendTyping(conversationId: string, userId: string, userName: string, isTyping: boolean): void {
        this.sendMessage('/app/chat.typing', {
            conversationId,
            userId,
            userName,
            isTyping
        });
    }

    markRead(conversationId: string): void {
        this.sendMessage(`/app/chat.markRead/${conversationId}`, {});
    }

    private handleMessage(type: string, data: any): void {
        const handler = this.messageHandlers.get(type);
        if (handler) {
            handler(data);
        }
    }

    onMessage(type: string, handler: (data: any) => void): void {
        this.messageHandlers.set(type, handler);
    }

    disconnect(): void {
        if (this.client) {
            this.client.deactivate();
            this.client = null;
            this.subscriptions.clear();
        }
    }
}

export const websocketService = new WebSocketService();