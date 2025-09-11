// @ts-nocheck
"use client";

import { Input } from "@heroui/input";
import { Link } from "@heroui/link";
import { Button } from "@heroui/button";
import { Code } from "@heroui/code";
import { Select, SelectItem } from "@heroui/select";
import { Card, CardBody } from "@heroui/card";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  useDisclosure,
} from "@heroui/modal";
import { useState } from "react";

import { title } from "@/components/primitives";
import { httpMethods } from "@/lib/constants";

// Authentication key options
const authKeyOptions = [
  { key: "Authkey", label: "Authkey" },
  { key: "authentication_key", label: "authentication_key" },
  { key: "authKey", label: "authKey" }
];

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [initialHttpMethod, setInitialHttpMethod] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorData, setErrorData] = useState(null);
  const [ageError, setAgeError] = useState("");
  const [initialHttpMethodError, setInitialHttpMethodError] = useState("");
  
  // Authentication states
  const [authKeyType, setAuthKeyType] = useState("");
  const [authKey, setAuthKey] = useState("");
  const [authKeyTypeError, setAuthKeyTypeError] = useState("");
  const [authKeyError, setAuthKeyError] = useState("");

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const {
    isOpen: isSecondModalOpen,
    onOpen: onSecondModalOpen,
    onOpenChange: onSecondModalOpenChange,
  } = useDisclosure();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInitialHttpMethodError("");

    if (initialHttpMethod !== "POST") {
      setInitialHttpMethodError(
        "Invalid HTTP method. Please select the correct method for creating data.",
      );

      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("https://prelim-exam.onrender.com/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
          age: age,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        console.log("Login successful:", data);
        setSuccessData(data);
        // Directly open the authentication modal since login was successful
        onOpen();
      } else {
        const data = await response.json();

        console.log("Login failed: ", data);
        setErrorData(data);
        onOpen();
      }
    } catch (error) {
      console.error("Network error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthKeyTypeError("");
    setAuthKeyError("");

    if (authKeyType !== "authKey") {
      setAuthKeyTypeError("Please select the correct authentication key type.");
      return;
    }

    if (!authKey.trim()) {
      setAuthKeyError("Please enter the authentication key.");
      return;
    }

    setIsFetching(true);

    try {
      const response = await fetch("https://prelim-exam.onrender.com/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
          age: age,
          authKey: authKey,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Auth successful:", data);
        setSuccessData(data);
        onOpenChange(); // Close first modal
        onSecondModalOpen(); // Open third modal
      } else {
        const data = await response.json();
        console.log("Auth failed: ", data);
        setErrorData(data);
      }
    } catch (error) {
      console.error("Network error:", error);
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <section className="flex flex-col items-center justify-center gap-4 py-8 md:py-10">
      <div className="inline-block max-w-xl text-center justify-center">
        <span className={title()}>Capture the&nbsp;</span>
        <span className={title({ color: "yellow" })}>Postman 2.0&nbsp;</span>
        <br />
        <div className="mt-4 text-default-500 text-sm">
          Create new user data with the parameter <Code>username</Code> (your
          surname) and a <Code>password</Code> (a fictional password) using
          <Code>/signup</Code> as an endpoint to get the answer for number 1.
        </div>
      </div>

      <Card className="w-full max-w-md mt-8">
        <CardBody>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <Select
              isRequired
              className="max-w"
              errorMessage={initialHttpMethodError}
              isInvalid={!!initialHttpMethodError}
              label="HTTP Method"
              placeholder="Select the correct HTTP method"
              selectedKeys={initialHttpMethod ? [initialHttpMethod] : []}
              onSelectionChange={(keys) => {
                const selectedKey = Array.from(keys)[0] as string;

                setInitialHttpMethod(selectedKey);
                setInitialHttpMethodError("");
              }}
            >
              {httpMethods.map((httpMethod) => (
                <SelectItem key={httpMethod.key}>{httpMethod.label}</SelectItem>
              ))}
            </Select>
            <Input
              isRequired
              label="Username"
              placeholder="Enter your surname"
              type="text"
              value={username}
              variant="bordered"
              onValueChange={setUsername}
            />
            <Input
              isRequired
              label="Password"
              placeholder="Enter your password"
              type="password"
              value={password}
              variant="bordered"
              onValueChange={setPassword}
            />
            <Input
              isRequired
              label="Age"
              placeholder="Enter your age"
              type="age"
              value={age}
              variant="bordered"
              onValueChange={setAge}
            />
            <Button
              className="w-full"
              color="primary"
              isLoading={isLoading}
              size="md"
              type="submit"
            >
              {isLoading ? "Logging In..." : "Login"}
            </Button>
          </form>
        </CardBody>
      </Card>

    <div className="mt-4 text-default-500 text-sm flex items-center gap-2">
     <Link
            className="flex items-center gap-1 text-current"
            href="/"
            title="home page"
            >
            <span className="text-default-600 text-sm">Don't have an account? </span>
            <p className="text-primary text-sm">Sign Up</p>
            </Link>
    </div>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Error? Again! 🤦‍♂️
              </ModalHeader>
              <ModalBody className="p-6">
                {errorData && (
                  <div>
                    <p className="text-sm">{errorData.message}</p>
                  </div>
                )}

                <form
                  className="flex flex-col gap-4 mt-8"
                  onSubmit={handleAuthSubmit}
                >
                  <Select
                    isRequired
                    errorMessage={authKeyTypeError}
                    isInvalid={!!authKeyTypeError}
                    label="Authentication Key Type"
                    placeholder="Select authentication key type"
                    selectedKeys={authKeyType ? [authKeyType] : []}
                    onSelectionChange={(keys) => {
                      const selectedKey = Array.from(keys)[0] as string;
                      setAuthKeyType(selectedKey);
                      setAuthKeyTypeError("");
                    }}
                  >
                    {authKeyOptions.map((option) => (
                      <SelectItem key={option.key}>{option.label}</SelectItem>
                    ))}
                  </Select>
                  <Input
                    isRequired
                    errorMessage={authKeyError}
                    isInvalid={!!authKeyError}
                    label="Authentication Key"
                    placeholder="Enter your authentication key"
                    type="text"
                    value={authKey}
                    variant="bordered"
                    onValueChange={(value) => {
                      setAuthKey(value);
                      setAuthKeyError("");
                    }}
                  />
                  <Button
                    className="w-full"
                    color="primary"
                    isLoading={isFetching}
                    size="md"
                    type="submit"
                  >
                    {isFetching ? "Submitting..." : "Submit Authentication"}
                  </Button>
                </form>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isSecondModalOpen} onOpenChange={onSecondModalOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Sumakses 🎉
              </ModalHeader>
              <ModalBody className="p-6">
                {successData && (
                  <div>
                    <p className="text-sm">{successData.message}</p>
                  </div>
                )}
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </section>
  );
}