SCRIPTS_DIR := $(shell pwd)/scripts
INSTALL_DIR := /usr/local/bin

.PHONY: install uninstall

install:
	ln -sf "$(SCRIPTS_DIR)/notify" "$(INSTALL_DIR)/notify"
	@echo "Installed: notify -> $(SCRIPTS_DIR)/notify"

uninstall:
	rm -f "$(INSTALL_DIR)/notify"
	@echo "Removed: $(INSTALL_DIR)/notify"

help:
	@echo "Usage:"
	@echo "  make install    - Install notify CLI to /usr/local/bin"
	@echo "  make uninstall  - Remove notify CLI from /usr/local/bin"

