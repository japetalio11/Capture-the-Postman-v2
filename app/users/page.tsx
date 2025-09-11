"use client";

import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/table";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/modal";
import { Chip } from "@heroui/chip";
import { Spinner } from "@heroui/spinner";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Alert } from "@heroui/alert";
import { Code } from "@heroui/code";
import { title } from "@/components/primitives";
import { httpMethods } from "@/lib/constants";

interface User {
  _id: string;
  username: string;
  age: number;
  code: string;
  role: string;
}

interface Pet {
  _id: string;
  owner: string;
  name: string;
  type: string;
}

interface SearchApiResponse {
  user: User;
  message?: string;
}

const columns = [
  { name: "ID", uid: "_id" },
  { name: "USERNAME", uid: "username" },
  { name: "AGE", uid: "age" },
  { name: "CODE", uid: "code" },
  { name: "ROLE", uid: "role" },
  { name: "ACTIONS", uid: "actions" },
];

const editableFields = [
  { key: "username", label: "Username" },
  { key: "age", label: "Age" },
  { key: "code", label: "Code" },
  { key: "role", label: "Role" },
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [apiMessage, setApiMessage] = useState<string>("");
  const [editMessage, setEditMessage] = useState<string>("");
  const [searchInput, setSearchInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Modals
  const { isOpen, onOpen, onOpenChange } = useDisclosure(); // edit modal
  const {
    isOpen: isSuccessOpen,
    onOpen: onSuccessOpen,
    onOpenChange: onSuccessOpenChange,
  } = useDisclosure();
  const {
    isOpen: isPetOpen,
    onOpen: onPetOpen,
    onOpenChange: onPetOpenChange,
  } = useDisclosure();
  const {
    isOpen: isPetSuccessOpen,
    onOpen: onPetSuccessOpen,
    onOpenChange: onPetSuccessOpenChange,
  } = useDisclosure();
  const {
    isOpen: isPetViewOpen,
    onOpen: onPetViewOpen,
    onOpenChange: onPetViewOpenChange,
  } = useDisclosure();
  const {
    isOpen: isPetFinalOpen,
    onOpen: onPetFinalOpen,
    onOpenChange: onPetFinalOpenChange,
  } = useDisclosure();

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedHttpMethod, setSelectedHttpMethod] = useState("PUT");
  const [selectedField, setSelectedField] = useState("username");
  const [editValue, setEditValue] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [ownerId, setOwnerId] = useState("");
  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState("");
  const [petMessage, setPetMessage] = useState("");
  const [pets, setPets] = useState<Pet[]>([]);
  const [isAddingPet, setIsAddingPet] = useState(false);

  // View Pets step states
  const [viewStep, setViewStep] = useState<"initial" | "allPets">("initial");
  const [allPetsMessage, setAllPetsMessage] = useState("");
  const [userIdInput, setUserIdInput] = useState("");

  // Final modal
  const [finalPetMessage, setFinalPetMessage] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError("");

    if (!searchInput.trim()) {
      setSearchError("Please enter a search term.");
      return;
    }

    setIsSearching(true);
    setHasSearched(true);
    try {
      const response = await fetch(
        `https://prelim-exam.onrender.com/users/${searchInput}`,
        { method: "GET", headers: { "Content-Type": "application/json" } }
      );

      if (response.ok) {
        const data: SearchApiResponse = await response.json();
        setUsers([data.user]);
        setApiMessage(data.message || "");
      } else {
        const errorData = await response.json();
        setSearchError(
          `User not found: ${errorData.message || response.statusText}`
        );
        setUsers([]);
        setApiMessage("No users found");
      }
    } catch (error) {
      console.error("Error searching user:", error);
      setSearchError("Failed to search user. Please try again.");
      setUsers([]);
      setApiMessage("Search failed");
    } finally {
      setIsSearching(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!editingUser || !editValue.trim()) return;
    if (selectedHttpMethod !== "PATCH") {
      setSearchError("Invalid HTTP method. Please use PATCH to update.");
      return;
    }

    setIsEditing(true);
    try {
      const updateData = {
        [selectedField]:
          selectedField === "age" ? parseInt(editValue) : editValue,
      };

      const response = await fetch(
        `https://prelim-exam.onrender.com/users/${editingUser._id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUsers((prev) =>
          prev.map((user) =>
            user._id === editingUser._id ? { ...user, ...updateData } : user
          )
        );
        setEditMessage(data.message || "User updated successfully");
        onSuccessOpen();
        onOpenChange();
        setEditValue("");
      } else {
        const errorData = await response.json();
        setSearchError(
          `Failed to update user: ${errorData.message || response.statusText}`
        );
      }
    } catch (error) {
      console.error("Error updating user:", error);
      setSearchError("Failed to update user. Please try again.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingPet(true);
    try {
      const response = await fetch(
        "https://prelim-exam.onrender.com/pets/new",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ownerId, name: petName, type: petType }),
        }
      );
      const data = await response.json();
      setPetMessage(data.message || "Pet added successfully");
      onPetOpenChange();
      onPetSuccessOpen();
    } catch (error) {
      console.error("Error adding pet:", error);
      setPetMessage("Failed to add pet. Please try again.");
      onPetOpenChange();
      onPetSuccessOpen();
    } finally {
      setIsAddingPet(false);
    }
  };

  const handleViewPets = async () => {
    try {
      const response = await fetch(
        `https://prelim-exam.onrender.com/users/${searchInput}/pets`,
        { method: "GET" }
      );
      const data = await response.json();
      setPetMessage(data.message || "");
      setPets(data.pets || []);
      onPetSuccessOpenChange(); // close success modal
      onPetViewOpen(); // open view modal
      setViewStep("initial");
    } catch (error) {
      console.error("Error fetching pets:", error);
      setPetMessage("Failed to fetch pets.");
      setPets([]);
      onPetSuccessOpenChange();
      onPetViewOpen();
      setViewStep("initial");
    }
  };

  const handleViewAllPets = async () => {
    try {
      const response = await fetch("https://prelim-exam.onrender.com/pets", {
        method: "GET",
      });
      const data = await response.json();
      setAllPetsMessage(data.message || "");
      setViewStep("allPets");
    } catch (error) {
      console.error("Error fetching all pets:", error);
      setAllPetsMessage("Failed to fetch pets.");
      setViewStep("allPets");
    }
  };

  const handleContinue = async () => {
    if (!userIdInput.trim()) return;
    try {
      const response = await fetch(
        `https://prelim-exam.onrender.com/pets?userId=${userIdInput}`,
        { method: "GET" }
      );
      const data = await response.json();
      setFinalPetMessage(data.message || "No message returned");

      onPetViewOpenChange(); // close Pet View modal
      onPetFinalOpen(); // open Final modal
    } catch (error) {
      console.error("Error fetching user pets:", error);
      setFinalPetMessage("Failed to fetch user pets.");
      onPetViewOpenChange();
      onPetFinalOpen();
    }
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditValue("");
    onOpen();
  };

  const renderCell = (user: User, columnKey: React.Key) => {
    const cellValue = user[columnKey as keyof User];
    switch (columnKey) {
      case "_id":
        return <span className="text-small font-mono">{user._id}</span>;
      case "username":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-small capitalize">{user.username}</p>
          </div>
        );
      case "age":
        return (
          <Chip className="capitalize font-mono text-xs" color="default" size="sm" variant="flat">
            {user.age}
          </Chip>
        );
      case "code":
        return (
          <Chip className="capitalize font-mono text-xs" color="primary" size="sm" variant="flat">
            {user.code}
          </Chip>
        );
      case "role":
        return (
          <Chip className="capitalize font-mono text-xs" color="secondary" size="sm" variant="flat">
            {user.role}
          </Chip>
        );
      case "actions":
        return (
          <Button size="sm" color="primary" variant="flat" onPress={() => openEditModal(user)}>
            Edit
          </Button>
        );
      default:
        return cellValue?.toString() || "N/A";
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 max-w-7xl mx-auto">
      <span className={title()}>User Management 👤</span>

      <form onSubmit={handleSearch} className="flex gap-2 mt-4">
        <Input
          placeholder="Enter user ID or search term"
          value={searchInput}
          onValueChange={setSearchInput}
          className="flex-1"
        />
        <Button color="primary" type="submit" isLoading={isSearching}>
          {isSearching ? "Searching..." : "Search"}
        </Button>
      </form>
      {searchError && <p className="text-danger text-small">{searchError}</p>}

      <Table aria-label="Users table">
        <TableHeader columns={columns}>
          {(column) => <TableColumn key={column.uid}>{column.name}</TableColumn>}
        </TableHeader>
        <TableBody
          emptyContent={
            hasSearched ? (
              <p className="text-default-500">No user found</p>
            ) : (
              <p className="text-default-500">Use search to find users</p>
            )
          }
          isLoading={isSearching}
          items={users}
          loadingContent={<Spinner label="Searching..." />}
        >
          {(user) => (
            <TableRow key={user._id}>
              {(columnKey) => <TableCell>{renderCell(user, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>

      {apiMessage && (
        <Alert color="warning" variant="flat" className="text-sm mt-4">
          {apiMessage}
        </Alert>
      )}

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Edit User</ModalHeader>
              <ModalBody className="p-6 flex flex-col gap-4">
                <Select
                  isRequired
                  label="HTTP Method"
                  onSelectionChange={(keys) =>
                    setSelectedHttpMethod(Array.from(keys)[0] as string)
                  }
                >
                  {httpMethods.map((m) => (
                    <SelectItem key={m.key}>{m.label}</SelectItem>
                  ))}
                </Select>
                <Select
                  isRequired
                  label="Field to Edit"
                  onSelectionChange={(keys) =>
                    setSelectedField(Array.from(keys)[0] as string)
                  }
                >
                  {editableFields.map((f) => (
                    <SelectItem key={f.key}>{f.label}</SelectItem>
                  ))}
                </Select>
                <Input
                  isRequired
                  label="New Value"
                  value={editValue}
                  onValueChange={setEditValue}
                  placeholder={`Enter new ${selectedField}`}
                />
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="flat" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" onPress={handleEditSubmit} isLoading={isEditing}>
                  Edit
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isSuccessOpen} onOpenChange={onSuccessOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Update Successful 🎉</ModalHeader>
              <ModalBody className="p-6 flex flex-col gap-4">
                <p className="text-sm">{editMessage}</p>
                <Button color="primary" onPress={onPetOpen}>
                  Add Pet
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isPetOpen} onOpenChange={onPetOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Add a Pet 🐶</ModalHeader>
              <ModalBody className="p-6 flex flex-col gap-4">
                <form className="flex flex-col gap-4" onSubmit={handleAddPet}>
                  <Input label="Owner Id" value={ownerId} onValueChange={setOwnerId} isRequired />
                  <Input label="Name" value={petName} onValueChange={setPetName} isRequired />
                  <Input label="Type" value={petType} onValueChange={setPetType} isRequired />
                  <Button type="submit" color="primary" isLoading={isAddingPet}>
                    {isAddingPet ? "Adding..." : "Add Pet"}
                  </Button>
                </form>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isPetSuccessOpen} onOpenChange={onPetSuccessOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Pet Added 🐾</ModalHeader>
              <ModalBody className="p-6 flex flex-col gap-4">
                <p className="text-sm">{petMessage}</p>
                <Button color="primary" onPress={handleViewPets} className="mt-4">
                  View
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isPetViewOpen} onOpenChange={onPetViewOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Pet Records 🐾</ModalHeader>
              <ModalBody className="p-6 flex flex-col gap-4">
                {viewStep === "initial" ? (
                  <>
                    <p className="text-sm">{petMessage}</p>
                    {pets.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {pets.map((pet) => (
                          <div key={pet._id} className="flex flex-col gap-1">
                            <p><Code>&apos;_id&apos;</Code>: {pet._id}</p>
                            <p><Code>&apos;owner&apos;</Code>: {pet.owner}</p>
                            <p><Code>&apos;name&apos;</Code>: {pet.name}</p>
                            <p><Code>&apos;type&apos;</Code>: {pet.type}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-default-500">No pets found</p>
                    )}
                    <Button color="primary" onPress={handleViewAllPets} className="mt-4">
                      View Pets
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-sm">{allPetsMessage}</p>
                    <Input
                      label="User ID"
                      placeholder="Enter User ID"
                      value={userIdInput}
                      onValueChange={setUserIdInput}
                    />
                    <Button color="primary" onPress={handleContinue}>
                      Continue
                    </Button>
                  </>
                )}
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isPetFinalOpen} onOpenChange={onPetFinalOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Pets Lookup ✅</ModalHeader>
              <ModalBody className="p-6 flex flex-col gap-4">
                <p className="text-sm">{finalPetMessage}</p>
                <Button color="primary" onPress={onClose} className="mt-4">
                  Close
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
