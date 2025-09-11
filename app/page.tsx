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
      const response = await fetch("https://prelim-exam.onrender.com/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        console.log("Sign up successful:", data);
        setSuccessData(data);
        onSecondModalOpen();
      } else {
        const data = await response.json();

        console.log("Sign up failed: ", data);
        setErrorData(data);
        onOpen();
      }
    } catch (error) {
      console.error("Network error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAgeError("");

    if (!age) {
      setAgeError("Age is required");
      return;
    }

    setIsFetching(true);

    try {
      const response = await fetch("https://prelim-exam.onrender.com/signup", {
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

        console.log("Age submission successful:", data);
        setSuccessData(data);
        onOpenChange(); // Close the error modal
        onSecondModalOpen(); // Open the success modal
      } else {
        const data = await response.json();

        console.log("Age submission failed: ", data);
        setAgeError(data.message || "Failed to submit age");
      }
    } catch (error) {
      console.error("Network error:", error);
      setAgeError("Network error occurred");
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
            <Button
              className="w-full"
              color="primary"
              isLoading={isLoading}
              size="md"
              type="submit"
            >
              {isLoading ? "Signing Up..." : "Sign Up"}
            </Button>
          </form>
        </CardBody>
      </Card>

    <div className="mt-4 text-default-500 text-sm flex items-center gap-2">
     <Link
            className="flex items-center gap-1 text-current"
            href="/login"
            title="login page"
            >
            <span className="text-default-600 text-sm">Already have an account? </span>
            <p className="text-primary text-sm">Login</p>
            </Link>
    </div>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Oops, we have an error! 🤦‍♂️
              </ModalHeader>
              <ModalBody className="p-6">
                {errorData && (
                  <div>
                    <p className="text-sm">{errorData.message}</p>
                  </div>
                )}

                <form
                  className="flex flex-col gap-4 mt-8"
                  onSubmit={handleAgeSubmit}
                >
                  <Input
                    isRequired
                    errorMessage={ageError}
                    isInvalid={!!ageError}
                    label="Age"
                    placeholder="Set your age"
                    type="text"
                    value={age}
                    variant="bordered"
                    onValueChange={(value) => {
                      setAge(value);
                      setAgeError("");
                    }}
                  />
                  <Button
                    className="w-full"
                    color="primary"
                    isLoading={isFetching}
                    size="md"
                    type="submit"
                  >
                    {isFetching ? "Submitting..." : "Submit Age"}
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
                Success! 🎉
              </ModalHeader>
              <ModalBody className="p-6">
                {successData && (
                  <div>
                    <p className="text-sm">{successData.message}</p>
                    <p className="mt-8">
                      <Code>&apos;code&apos;</Code>: {successData.code}
                    </p>
                    <p className="mt-4">
                      <Code>&apos;id&apos;</Code>: {successData.id}
                    </p>
                  </div>
                )}
                
                <Button
                  className="w-full mt-4"
                  color="primary"
                  onPress={onClose}
                >
                  Close
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </section>
  );
}