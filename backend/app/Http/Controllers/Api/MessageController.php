<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    // List messages between two users
    public function index($receiverId)
    {
        $senderId = auth()->id();

        return Message::where(function ($query) use ($senderId, $receiverId) {
            $query->where('sender_id', $senderId)->where('receiver_id', $receiverId);
        })->orWhere(function ($query) use ($senderId, $receiverId) {
            $query->where('sender_id', $receiverId)->where('receiver_id', $senderId);
        })->orderBy('created_at', 'asc')->get();
    }

    //store a new message
    public function store(Request $request)
    {
        $data = $request->validate([
            'message' => 'required|string',
            'receiver_id' => 'required|exists:users,id',
        ]);

        $data['sender_id'] = auth()->id();

        // Create a new message
        $message = Message::create($data);

        // Dispatch the MessageSent broadcast event
        broadcast(new MessageSent($message))->toOthers();

        return response()->json($message, 201);
    }
}
