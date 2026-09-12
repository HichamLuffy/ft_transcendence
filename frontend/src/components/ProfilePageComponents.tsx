import React from "react";
import Card from "./common/Card";
import { Check, X } from "lucide-react";
import Button from "./common/Button";
import { Link } from "react-router";

const fakeRequests = [
  {
    id: 1,
    name: "John Doe",
    image: "https://randomuser.me/api/portraits/men/1.jpg",
  },
  {
    id: 2,
    name: "Jane Smith",
    image: "https://randomuser.me/api/portraits/women/2.jpg",
  },
  {
    id: 3,
    name: "Mike Johnson",
    image: "https://randomuser.me/api/portraits/men/3.jpg",
  },
  {
    id: 4,
    name: "Emily Davis",
    image: "https://randomuser.me/api/portraits/women/4.jpg",
  },
];

export function IncomingRequests() {
  return (
    <div className="p-2 rounded-sm">
      <div className="flex justify-between">
        <h5 className="font-semibold text-lg">Pending requests</h5>{" "}
        <Link to={"/friends"} className="text-primary underline block">
          view all
        </Link>
      </div>
      <div className="flex flex-col gap-2 mt-2">
        {fakeRequests.map((request) => (
          <div key={request.id} className="flex items-center justify-between ">
            <div className="flex items-center gap-2">
              <img
                src={request.image}
                alt={request.name}
                className="w-8 h-8 rounded-full"
              />
              <span className="text-sm">{request.name}</span>
            </div>
            <div className="flex gap-1">
              <button className="p-1 text-sm h-8 aspect-square rounded-full hover:bg-primary/20 text-primary hover:border border-primary flex items-center justify-center">
                <Check size={16} />{" "}
              </button>
              <button className="p-1 text-sm h-8 aspect-square rounded-full hover:bg-destructive/20 text-destructive hover:border border-destructive flex items-center justify-center">
                <X size={16} />{" "}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
