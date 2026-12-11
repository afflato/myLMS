Vagrant.configure("2") do |config|
  config.vm.synced_folder ".", "/vagrant", type: "rsync"

  # =====================================
  # Manage local /etc/hosts via vagrant-hostmanager
  # =====================================
  # if Vagrant.has_plugin?("vagrant-hostmanager")
  #   config.hostmanager.enabled = true
  #   config.hostmanager.manage_host = true
  #   config.hostmanager.manage_guest = false
  #   config.hostmanager.ignore_private_ip = false
  # end

  # =====================================
  # VM 1: Ubuntu - React + Nginx
  # =====================================
  config.vm.define "frontend" do |frontend|
    frontend.vm.box = "bento/ubuntu-24.04"
    frontend.vm.hostname = "lms-frontend"
    # frontend.vm.hostmanager.aliases = ["frontend.app"] if Vagrant.has_plugin?("vagrant-hostmanager")

    frontend.vm.network "private_network",
      ip: "192.168.56.10",
      libvirt__network_name: "lms-net"

    frontend.vm.provider :libvirt do |lv|
      lv.memory = 1536
      lv.cpus = 1
      lv.graphics_type = "none"
      lv.nested = false
    end

    frontend.vm.provision "shell", path: "scripts/provision-frontend.sh"
  end

  # =====================================
  # VM 2: CentOS - Spring Boot + H2
  # =====================================
  config.vm.define "backend" do |backend|
    backend.vm.box = "generic/centos9s"
    backend.vm.hostname = "lms-backend"
    # backend.vm.hostmanager.aliases = ["backend.app"] if Vagrant.has_plugin?("vagrant-hostmanager")

    backend.vm.network "private_network",
      ip: "192.168.56.11",
      libvirt__network_name: "lms-net"

    backend.vm.provider :libvirt do |lv|
      lv.memory = 2048
      lv.cpus = 2
      lv.graphics_type = "none"
      lv.nested = false
    end

    backend.vm.provision "shell", path: "scripts/provision-backend.sh"
  end
end
