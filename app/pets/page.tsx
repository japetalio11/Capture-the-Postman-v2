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
import { Spinner } from "@heroui/spinner";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Alert } from "@heroui/alert";
import { Chip } from "@heroui/chip";
import { Code } from "@heroui/code";
import { title } from "@/components/primitives";
import { Pagination } from "@heroui/pagination";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/modal";
import { useRouter } from "next/navigation";

interface Owner {
  _id: string;
  username: string;
}

interface Pet {
  _id: string;
  owner: Owner;
  name: string;
  type: string;
  __v: number;
}

interface ApiResponse {
  message: string;
  pets: Pet[];
}

interface CountResponse {
  message: string;
}

const columns = [
  { name: "PET ID", uid: "_id" },
  { name: "OWNER ID", uid: "ownerId" },
  { name: "OWNER USERNAME", uid: "ownerUsername" },
  { name: "NAME", uid: "name" },
  { name: "TYPE", uid: "type" },
  { name: "ACTIONS", uid: "actions" },
];

export default function PetManagementPage() {
  const router = useRouter();
  const [idInput, setIdInput] = useState("");
  const [pets, setPets] = useState<Pet[]>([]);
  const [apiMessage, setApiMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  // Modal states
  const { isOpen: isCountOpen, onOpen: onCountOpen, onOpenChange: onCountOpenChange } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onOpenChange: onDeleteOpenChange } = useDisclosure();
  const { isOpen: isAgesOpen, onOpen: onAgesOpen, onOpenChange: onAgesOpenChange } = useDisclosure();
  const { isOpen: isUserCountOpen, onOpen: onUserCountOpen, onOpenChange: onUserCountOpenChange } = useDisclosure();
  const { isOpen: isLogoutOpen, onOpen: onLogoutOpen, onOpenChange: onLogoutOpenChange } = useDisclosure();
  
  // State variables
  const [petCountMessage, setPetCountMessage] = useState("");
  const [isLoadingCount, setIsLoadingCount] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [isDeletingPet, setIsDeletingPet] = useState(false);
  const [agesMessage, setAgesMessage] = useState("");
  const [isLoadingAges, setIsLoadingAges] = useState(false);
  const [userCountMessage, setUserCountMessage] = useState("");
  const [isLoadingUserCount, setIsLoadingUserCount] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const rowsPerPage = 5;

  const pages = Math.ceil(pets.length / rowsPerPage);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setApiMessage("");

    if (!idInput.trim()) {
      setError("Please enter a User ID.");
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch(
        `https://prelim-exam.onrender.com/pets?userId=${idInput}`,
        { method: "GET" }
      );
      const data: ApiResponse = await response.json();

      if (response.ok) {
        setPets(data.pets || []);
        setApiMessage(data.message || "");
        setPage(1); // reset to page 1 on verify
      } else {
        setPets([]);
        setError(data.message || "Failed to verify user.");
      }
    } catch (err) {
      console.error("Error verifying user:", err);
      setPets([]);
      setError("Failed to verify user. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDeletePet = async (petId: string) => {
    setIsDeletingPet(true);
    try {
      const response = await fetch(
        `https://prelim-exam.onrender.com/pets/${petId}`,
        { method: "DELETE" }
      );
      const data = await response.json();

      if (response.ok) {
        setDeleteMessage(data.message || "Pet deleted successfully");
        // Remove the deleted pet from the local state
        setPets(prev => prev.filter(pet => pet._id !== petId));
      } else {
        setDeleteMessage(data.message || "Failed to delete pet");
      }
      onDeleteOpen(); // Open the delete result modal
    } catch (err) {
      console.error("Error deleting pet:", err);
      setDeleteMessage("Failed to delete pet. Please try again.");
      onDeleteOpen();
    } finally {
      setIsDeletingPet(false);
    }
  };

  const handleRetrieveUsersAges = async () => {
    setIsLoadingAges(true);
    try {
      const response = await fetch(
        "https://prelim-exam.onrender.com/stats/users/ages",
        { method: "GET" }
      );
      const data: CountResponse = await response.json();

      if (response.ok) {
        setAgesMessage(data.message || "No message received");
        onDeleteOpenChange(); // Close delete modal
        onAgesOpen(); // Open ages modal
      } else {
        setAgesMessage("Failed to retrieve user ages");
        onDeleteOpenChange();
        onAgesOpen();
      }
    } catch (err) {
      console.error("Error retrieving user ages:", err);
      setAgesMessage("Failed to retrieve user ages. Please try again.");
      onDeleteOpenChange();
      onAgesOpen();
    } finally {
      setIsLoadingAges(false);
    }
  };

  const handleRetrieveUserCount = async () => {
    setIsLoadingUserCount(true);
    try {
      const response = await fetch(
        "https://prelim-exam.onrender.com/stats/users/count",
        { method: "GET" }
      );
      const data: CountResponse = await response.json();

      if (response.ok) {
        setUserCountMessage(data.message || "No message received");
        onAgesOpenChange(); // Close ages modal
        onUserCountOpen(); // Open user count modal
      } else {
        setUserCountMessage("Failed to retrieve user count");
        onAgesOpenChange();
        onUserCountOpen();
      }
    } catch (err) {
      console.error("Error retrieving user count:", err);
      setUserCountMessage("Failed to retrieve user count. Please try again.");
      onAgesOpenChange();
      onUserCountOpen();
    } finally {
      setIsLoadingUserCount(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const response = await fetch(
        "https://prelim-exam.onrender.com/logout",
        { 
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const data: CountResponse = await response.json();

      if (response.ok) {
        setLogoutMessage(data.message || "Logout successful");
        onLogoutOpen(); // Open logout modal
      } else {
        setLogoutMessage(data.message || "Failed to logout");
        onLogoutOpen();
      }
    } catch (err) {
      console.error("Error logging out:", err);
      setLogoutMessage("Failed to logout. Please try again.");
      onLogoutOpen();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogoutClose = () => {
    onLogoutOpenChange(false);
    router.push("/");
  };

  const handleRetrievePetCount = async () => {
    setIsLoadingCount(true);
    try {
      const response = await fetch(
        "https://prelim-exam.onrender.com/stats/pets/count",
        { method: "GET" }
      );
      const data: CountResponse = await response.json();

      if (response.ok) {
        setPetCountMessage(data.message || "No message received");
        onCountOpen(); // Open the modal
      } else {
        setPetCountMessage("Failed to retrieve pet count");
        onCountOpen();
      }
    } catch (err) {
      console.error("Error retrieving pet count:", err);
      setPetCountMessage("Failed to retrieve pet count. Please try again.");
      onCountOpen();
    } finally {
      setIsLoadingCount(false);
    }
  };

  const renderCell = (pet: Pet, columnKey: React.Key) => {
    switch (columnKey) {
      case "_id":
        return <Code>{pet._id}</Code>;
      case "ownerId":
        return <span className="text-small font-mono">{pet.owner?._id}</span>;
      case "ownerUsername":
        return pet.owner?.username || "N/A";
      case "name":
        return (
          <Chip size="sm" color="primary" variant="flat">
            {pet.name}
          </Chip>
        );
      case "type":
        return (
          <Chip size="sm" color="secondary" variant="flat">
            {pet.type}
          </Chip>
        );
      case "actions":
        return (
          <Button 
            size="sm" 
            color="danger" 
            variant="flat" 
            onPress={() => handleDeletePet(pet._id)}
            isLoading={isDeletingPet}
          >
            {isDeletingPet ? "Deleting..." : "Delete"}
          </Button>
        );
      default:
        return "N/A";
    }
  };

  // Paginated pets
  const paginatedPets = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return pets.slice(start, end);
  }, [page, pets]);

  return (
    <div className="flex flex-col gap-4 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <span className={title()}>Pet Management 🐾</span>
        <Button color="default" variant="bordered" onPress={handleLogout} isLoading={isLoggingOut}>
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>

      <form onSubmit={handleVerify} className="flex gap-2 mt-4">
        <Input
          placeholder="Enter User ID"
          value={idInput}
          onValueChange={setIdInput}
          className="flex-1"
        />
        <Button color="primary" type="submit" isLoading={isVerifying}>
          {isVerifying ? "Verifying..." : "Verify"}
        </Button>
      </form>

      {error && <p className="text-danger text-small">{error}</p>}

      <Table aria-label="Pets table">
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.uid} align={"start"}>
              {column.name}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody
          emptyContent={
            <div className="flex flex-col items-center gap-2 py-8">
              <p className="text-default-500">No pets found</p>
            </div>
          }
          isLoading={isVerifying}
          items={paginatedPets}
          loadingContent={<Spinner label="Loading pets..." />}
        >
          {(pet) => (
            <TableRow key={pet._id}>
              {(columnKey) => <TableCell>{renderCell(pet, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>

      {pets.length > 0 && (
        <div className="flex w-full justify-end">
          <Pagination
            isCompact
            showControls
            showShadow
            color="default"
            page={page}
            total={pages}
            onChange={(page) => setPage(page)}
          />
        </div>
      )}


      {apiMessage && (
        <Alert color="warning" variant="flat" className="text-sm mt-4">
          {apiMessage}
          <Button 
            size="sm" 
            color="warning" 
            variant="bordered" 
            className="mt-4"
            onPress={handleRetrievePetCount}
            isLoading={isLoadingCount}
          >
            {isLoadingCount ? "Loading..." : "Retrieve Pet Count"}
          </Button>
        </Alert>
      )}

      <Modal isOpen={isCountOpen} onOpenChange={onCountOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Pet Count Statistics
              </ModalHeader>
              <ModalBody className="p-6">
                <p className="text-default-700">{petCountMessage}</p>
                 <Button color="danger" variant="flat" onPress={onClose} className="mt-4">
                  Close
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isDeleteOpen} onOpenChange={onDeleteOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Delete Pet Result
              </ModalHeader>
              <ModalBody className="p-6">
                <p className="text-default-700">{deleteMessage}</p>
                <Button 
                  color="primary" 
                  variant="flat" 
                  onPress={handleRetrieveUsersAges}
                  className="mt-4"
                  isLoading={isLoadingAges}
                >
                  {isLoadingAges ? "Loading..." : "Let's Check"}
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isAgesOpen} onOpenChange={onAgesOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                User Ages Statistics
              </ModalHeader>
              <ModalBody className="p-6">
                <p className="text-default-700">{agesMessage}</p>
                <Button 
                  color="primary" 
                  variant="flat" 
                  onPress={handleRetrieveUserCount}
                  className="mt-4"
                  isLoading={isLoadingUserCount}
                >
                  {isLoadingUserCount ? "Loading..." : "Let's Check"}
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isUserCountOpen} onOpenChange={onUserCountOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                User Count Statistics
              </ModalHeader>
              <ModalBody className="p-6">
                <p className="text-default-700">{userCountMessage}</p>
                <Button color="danger" variant="flat" onPress={onClose} className="mt-4">
                  Close
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isLogoutOpen} onOpenChange={onLogoutOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Logout
              </ModalHeader>
              <ModalBody className="p-6">
                <p className="text-default-700">{logoutMessage}</p>
                <Button color="danger" variant="flat" onPress={handleLogoutClose} className="mt-4">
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